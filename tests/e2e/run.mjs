// End-to-end checks against a production server and a THROWAWAY database. Run:  npm run build && npm run test:e2e
//
// Starts an in-memory MongoDB, seeds it (default accounts + website content), starts `next start` against it, drives it
// over real HTTP (cookies, CSRF, webhooks, rewrites, pages), then stops everything. Your real database is never touched.
//   node --import ./scripts/register-ts.mjs tests/e2e/run.mjs
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const free = () => new Promise((res) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
const PORT = await free();
const BASE = `http://localhost:${PORT}`;
const SESSION = "_t7a2c91e5d0";
const CSRF = "_k3f8b46a21";

let mongod, server, uri, adminEmail, adminPassword;
const jar = new Map();

// minimal cookie jar so the test behaves like a browser
const remember = (res) => { for (const c of res.headers.getSetCookie?.() ?? []) { const [pair] = c.split(";"); const i = pair.indexOf("="); jar.set(pair.slice(0, i), pair.slice(i + 1)); if (/Max-Age=0/i.test(c)) jar.delete(pair.slice(0, i)); } };
const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
async function call(path, { method = "GET", body, headers = {}, csrf = true, origin = true } = {}) {
  const h = {};
  if (jar.size) h.cookie = cookieHeader();
  if (origin) h.origin = BASE;
  if (csrf && jar.has(CSRF)) h["x-csrf-token"] = jar.get(CSRF);
  if (body !== undefined) h["content-type"] = "application/json";
  Object.assign(h, headers); // explicit headers win, so a test can send a foreign origin or a wrong token
  const res = await fetch(BASE + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), redirect: "manual" });
  remember(res);
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, text, json, headers: res.headers };
}

// A throwaway uploads folder with one tiny PNG, so /uploads can be tested without the real media.
const UPLOADS = mkdtempSync(path.join(os.tmpdir(), "tnsf-e2e-uploads-"));
mkdirSync(path.join(UPLOADS, "2024", "01"), { recursive: true });
writeFileSync(path.join(UPLOADS, "2024", "01", "pic.png"), Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64"));
writeFileSync(path.join(UPLOADS, "2024", "01", "notes.txt"), "private");

before(async () => {
  mongod = await MongoMemoryServer.create();
  uri = mongod.getUri() + "tnsf_e2e";
  const env = { ...process.env, MONGODB_URI: uri, PORT: String(PORT), NODE_ENV: "production", LOGIN_TOKEN_SECRET: "e2e-secret-0123456789abcdef0123456789abcdef", JWT_LIFETIME: "1d", RESET_PASSWORD_TOKEN_SIGNATURE: "e2e", RESET_PASSWORD_TOKEN_EXPIRATION: "1h", BLOCK_LIST_COUNT: "3", RAZORPAY_KEY_ID: "rzp_test", RAZORPAY_KEY_SECRET: "x", RAZORPAY_WEB_HOOK: "x", CRON_SECRET: "cron-e2e", UPLOADS_DIR: UPLOADS };

  // seed default accounts, then the website content
  await mongoose.connect(uri);
  const { seedDefaults } = await import("../../src/app/api/services/seedService.ts");
  await seedDefaults();
  const CONSTANT = (await import("../../src/app/api/utils/const.ts")).default;
  adminEmail = CONSTANT.SUPER_ADMIN_USER_DATA.email;
  adminPassword = CONSTANT.SUPER_ADMIN_USER_DATA.password;
  await mongoose.disconnect();
  const imp = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/import-site.mjs"], { env, encoding: "utf8" });
  assert.equal(imp.status, 0, imp.stderr);
  const cat = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/import-wp-catalog.mjs"], { env, encoding: "utf8" });
  assert.equal(cat.status, 0, cat.stderr);

  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env, stdio: ["ignore", "pipe", "pipe"] });
  let out = ""; server.stdout.on("data", (d) => (out += d)); server.stderr.on("data", (d) => (out += d));
  for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE + "/robots.txt")).ok) return; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 500)); }
  throw new Error("server did not start:\n" + out);
});
after(async () => { server?.kill(); await mongod?.stop(); });

test("public pages render", async () => {
  for (const p of ["/", "/shop/", "/aboutus/", "/contact/", "/magazines-subscriptions/", "/product/thulir-talent-test-2026/", "/sitemap.xml", "/robots.txt"]) {
    const r = await call(p);
    assert.equal(r.status, 200, `${p} -> ${r.status}`);
  }
  assert.equal((await call("/home-4/")).status, 404, "draft demo page must not be public");
  const admin = await call("/admin/");
  assert.equal(admin.status, 200, `/admin/ -> ${admin.status}`);
});

test("security headers and CSRF cookie", async () => {
  const r = await call("/");
  assert.equal(r.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.ok(jar.has(CSRF), "CSRF cookie issued on first visit");
});

test("writes are blocked without same-origin + CSRF token", async () => {
  const body = { email: adminEmail, password: adminPassword };
  assert.equal((await call("/api/account/login", { method: "POST", body, csrf: false, origin: false })).status, 403);
  assert.equal((await call("/api/account/login", { method: "POST", body, csrf: false })).status, 403, "missing token");
  assert.equal((await call("/api/account/login", { method: "POST", body, headers: { origin: "http://evil.example" } })).status, 403, "foreign origin");
  assert.equal((await call("/api/account/login", { method: "POST", body, headers: { "x-csrf-token": "wrong" }, csrf: false })).status, 403, "wrong token");
});

test("login sets an HttpOnly session cookie that authenticates later requests", async () => {
  const login = await call("/api/account/login", { method: "POST", body: { email: adminEmail, password: adminPassword } });
  assert.equal(login.status, 200, login.text);
  const setCookie = login.headers.getSetCookie().find((c) => c.startsWith(SESSION + "="));
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=strict/i);
  assert.equal(login.json.resultObject.token.includes("."), false, "no JWT in the body");

  assert.equal((await call("/api/cms/session")).status, 200, "cookie authenticates");
  // A bearer token marks a mobile app call: it must be the app token or a real sign-in token, never a made-up one.
  const forged = await fetch(BASE + "/api/cms/session", { headers: { authorization: "Bearer forged.token.value" } });
  assert.equal(forged.status, 401, "a made-up bearer token is refused");
});

test("unknown routes answer 404", async () => {
  assert.equal((await call("/api/nope")).status, 404);
});

test("logout ends the session", async () => {
  assert.equal((await call("/api/account/logout", { method: "POST" })).status, 200);
  assert.equal(jar.has(SESSION), false);
  assert.equal((await call("/api/cms/session")).status, 401);
});

test("webhooks are reachable without CSRF (they authenticate by signature)", async () => {
  const r = await call("/api/payments/webhooks-razorpay", { method: "POST", body: { event: "x" }, csrf: false, origin: false });
  assert.notEqual(r.status, 403, "must not be rejected by the CSRF check");
});

test("contact form validates, stores and rate limits", async () => {
  const good = { name: "E2E", email: "e2e@example.com", message: "hello" };
  assert.equal((await call("/api/contact", { method: "POST", body: good })).status, 201);
  assert.equal((await call("/api/contact", { method: "POST", body: { name: "", email: "x", message: "" } })).status, 400);
  let last;
  for (let i = 0; i < 6; i++) last = await call("/api/contact", { method: "POST", body: good });
  assert.equal(last.status, 429);
});

test("uploads are served safely from local storage", async () => {
  const ok = await call("/uploads/2024/01/pic.png");
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("content-type"), "image/png");
  assert.equal(ok.headers.get("x-content-type-options"), "nosniff");
  assert.equal((await call("/uploads/2024/01/missing.png")).status, 404);
  assert.equal((await call("/uploads/2024/01/notes.txt")).status, 404, "only media types are served");
  for (const p of ["/uploads/..%2f..%2fpackage.json", "/uploads/%2e%2e/%2e%2e/package.json", "/uploads/2024/..%2f..%2f..%2fpackage.json"]) {
    assert.notEqual((await call(p)).status, 200, p);
  }
});
