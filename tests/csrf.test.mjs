// Unit tests for the CSRF rules (no server, no database). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { bearerToken, checkCsrf, hostMatches, isAppRequest, isHttpsRequest, isSameOrigin, randomToken, safeEqual } from "../src/lib/csrf.ts";

const headers = (o) => ({ get: (n) => o[n.toLowerCase()] ?? null });
const HOST = "tnsf.example";

test("safe methods are never blocked", () => {
  for (const method of ["GET", "HEAD", "OPTIONS"]) assert.equal(checkCsrf({ method, headers: headers({}), host: HOST }).ok, true);
});

test("a write with no origin information is rejected", () => {
  const v = checkCsrf({ method: "POST", headers: headers({}), host: HOST, cookieToken: "abc" });
  assert.deepEqual(v, { ok: false, reason: "origin" });
});

test("a write from another site is rejected", () => {
  const v = checkCsrf({ method: "POST", headers: headers({ origin: "https://evil.example", "x-csrf-token": "abc" }), host: HOST, cookieToken: "abc" });
  assert.deepEqual(v, { ok: false, reason: "origin" });
});

test("same-origin write without a matching token is rejected", () => {
  const base = { method: "POST", host: HOST, cookieToken: "abc" };
  assert.deepEqual(checkCsrf({ ...base, headers: headers({ origin: `https://${HOST}` }) }), { ok: false, reason: "token" });
  assert.deepEqual(checkCsrf({ ...base, headers: headers({ origin: `https://${HOST}`, "x-csrf-token": "nope" }) }), { ok: false, reason: "token" });
  assert.deepEqual(checkCsrf({ method: "POST", host: HOST, headers: headers({ origin: `https://${HOST}`, "x-csrf-token": "abc" }) }), { ok: false, reason: "token" });
});

test("same-origin write with the matching token is allowed", () => {
  const v = checkCsrf({ method: "POST", host: HOST, cookieToken: "abc", headers: headers({ origin: `https://${HOST}`, "x-csrf-token": "abc" }) });
  assert.equal(v.ok, true);
});

test("falls back to Sec-Fetch-Site, then Referer, when Origin is absent", () => {
  assert.equal(isSameOrigin(headers({ "sec-fetch-site": "same-origin" }), HOST), true);
  assert.equal(isSameOrigin(headers({ "sec-fetch-site": "cross-site" }), HOST), false);
  assert.equal(isSameOrigin(headers({ referer: `https://${HOST}/contact/` }), HOST), true);
  assert.equal(isSameOrigin(headers({ referer: "https://evil.example/" }), HOST), false);
});

test("tokens are random, URL-safe and compared in constant shape", () => {
  const a = randomToken(), b = randomToken();
  assert.notEqual(a, b);
  assert.match(a, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(safeEqual(a, a), true);
  assert.equal(safeEqual(a, b), false);
  assert.equal(safeEqual("a", "ab"), false);
});

test("the mobile app is recognised by its client header or a bearer token", () => {
  assert.equal(isAppRequest(headers({ "x-tnsf-client": "mobile" })), true);
  assert.equal(isAppRequest(headers({ "x-tnsf-client": "Mobile" })), true);
  assert.equal(isAppRequest(headers({ authorization: "Bearer abc.def.ghi" })), true);
  assert.equal(isAppRequest(headers({ "x-tnsf-client": "web" })), false);
  assert.equal(isAppRequest(headers({ authorization: "Basic abc" })), false);
  assert.equal(isAppRequest(headers({ origin: `https://${HOST}`, cookie: "x=1" })), false);
});

test("bearerToken reads only a well-formed Bearer header", () => {
  assert.equal(bearerToken(headers({ authorization: "Bearer tok123" })), "tok123");
  assert.equal(bearerToken(headers({ authorization: "bearer tok123" })), "tok123");
  assert.equal(bearerToken(headers({ authorization: "Bearer " })), null);
  assert.equal(bearerToken(headers({ authorization: "Bearer a b" })), null);
  assert.equal(bearerToken(headers({})), null);
});

test("app writes skip the browser check; browser writes from elsewhere are still refused", () => {
  assert.equal(checkCsrf({ method: "POST", headers: headers({ "x-tnsf-client": "mobile" }), host: HOST }).ok, true);
  assert.equal(checkCsrf({ method: "DELETE", headers: headers({ authorization: "Bearer t" }), host: HOST }).ok, true);
  assert.deepEqual(checkCsrf({ method: "POST", headers: headers({ origin: "https://evil.example", "x-tnsf-client": "web" }), host: HOST, cookieToken: "abc" }), { ok: false, reason: "origin" });
});

test("cookies are Secure only for HTTPS requests (directly or behind the hosting proxy)", () => {
  assert.equal(isHttpsRequest(headers({}), "https://tnsf.co.in/my-account/"), true);
  assert.equal(isHttpsRequest(headers({}), "http://192.168.1.5:3000/my-account/"), false);
  assert.equal(isHttpsRequest(headers({ "x-forwarded-proto": "https" }), "http://internal:8080/"), true);
  assert.equal(isHttpsRequest(headers({ "x-forwarded-proto": "https,http" }), "http://internal:8080/"), true);
  assert.equal(isHttpsRequest(headers({ "x-forwarded-proto": "http" }), "http://internal:8080/"), false);
});

test("extra trusted hosts (e.g. a VS Code dev tunnel) pass the origin check but still need the token", () => {
  const trustedHosts = ["*.devtunnels.ms"];
  const tunnel = { origin: "https://761nbppv-3000.inc1.devtunnels.ms" };
  assert.deepEqual(checkCsrf({ method: "POST", host: "localhost:3000", headers: headers({ ...tunnel, "x-csrf-token": "abc" }), cookieToken: "abc", trustedHosts }), { ok: true });
  assert.deepEqual(checkCsrf({ method: "POST", host: "localhost:3000", headers: headers(tunnel), cookieToken: "abc", trustedHosts }), { ok: false, reason: "token" });
  assert.deepEqual(checkCsrf({ method: "POST", host: "localhost:3000", headers: headers({ ...tunnel, "x-csrf-token": "abc" }), cookieToken: "abc" }), { ok: false, reason: "origin" });
  assert.equal(hostMatches("a.devtunnels.ms:8443", trustedHosts), true);
  assert.equal(hostMatches("devtunnels.ms", trustedHosts), false);
  assert.equal(hostMatches("evil-devtunnels.ms", trustedHosts), false);
  assert.equal(hostMatches("devtunnels.ms.evil.example", trustedHosts), false);
  assert.equal(hostMatches("www.tnsf.co.in", ["www.tnsf.co.in"]), true);
});
