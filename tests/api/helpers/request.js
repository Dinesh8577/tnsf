/**
 * A supertest-style client that calls the real Next.js route handlers in-process (no server, no network).
 *
 *   await request.post("/api/v1/state/createState").set("Authorization", `Bearer ${token}`).send({ ... })
 *
 * - `/api/v1/...` is routed to src/app/api/... exactly like the rewrite in next.config.mjs.
 * - Sessions are cookies. When a response sets the session cookie, the jar remembers it under the `token` hint in the
 *   body; a later `Authorization: Bearer <hint>` is turned into that cookie, as a browser would send it. Any other bearer
 *   value is passed on as a real `Authorization` header (how the mobile app signs in); a value that is not a valid
 *   token is treated as signed out.
 * - `.field()` / `.attach()` build multipart form data; `.send()` sends JSON.
 */
const fs = require("fs");
const path = require("path");
const { NextRequest } = require("next/server");

const API_ROOT = path.resolve(__dirname, "../../../src/app/api");
const SESSION_COOKIE = require("../../../src/lib/authConfig").SESSION_COOKIE;
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".pdf": "application/pdf", ".csv": "text/csv" };

// Route table: every route.ts under src/app/api, with [param] segments.
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const routes = walk(API_ROOT)
  .filter((f) => path.basename(f) === "route.ts")
  .map((f) => ({ file: f, segments: path.relative(API_ROOT, path.dirname(f)).split(path.sep).filter(Boolean) }));

function match(pathname) {
  const parts = pathname.replace(/^\/api\/v1\//, "/api/").replace(/^\/api\//, "").split("/").filter(Boolean);
  for (const r of routes) {
    if (r.segments.length !== parts.length) continue;
    const params = {};
    const ok = r.segments.every((seg, i) => {
      const dyn = seg.match(/^\[(\w+)\]$/);
      if (dyn) { params[dyn[1]] = decodeURIComponent(parts[i]); return true; }
      return seg === parts[i];
    });
    if (ok) return { file: r.file, params };
  }
  return null;
}

const jar = new Map(); // session hint -> session cookie value

class Test {
  constructor(method, url) {
    this.method = method;
    this.url = url;
    this.headers = {};
    this.fields = [];
    this.files = [];
    this.payload = undefined;
  }
  set(name, value) { this.headers[name.toLowerCase()] = value; return this; }
  send(body) { this.payload = body; return this; }
  field(name, value) { this.fields.push([name, String(value)]); return this; }
  attach(name, file) { this.files.push([name, file]); return this; }

  async run() {
    const u = new URL(this.url, "http://localhost:3000");
    const found = match(u.pathname);
    if (!found) return { status: 404, body: { success: false, errorMessage: "Route does not exist" }, headers: new Headers() };

    const headers = new Headers({ host: "localhost:3000", origin: "http://localhost:3000" });
    for (const [k, v] of Object.entries(this.headers)) if (k !== "authorization") headers.set(k, v);
    const bearer = (this.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (jar.has(bearer)) headers.set("cookie", `${SESSION_COOKIE}=${jar.get(bearer)}`);
    else if (bearer) headers.set("authorization", `Bearer ${bearer}`); // a real token, as the mobile app sends it

    let body;
    if (this.fields.length || this.files.length) {
      const form = new FormData();
      for (const [k, v] of this.fields) form.append(k, v);
      for (const [k, file] of this.files) {
        // a path, a Buffer, or an fs.ReadStream (supertest accepts all three)
        const filePath = typeof file === "string" ? file : file && file.path;
        const buf = Buffer.isBuffer(file) ? file : fs.readFileSync(filePath);
        const name = filePath ? path.basename(String(filePath)) : "upload";
        form.append(k, new File([buf], name, { type: MIME[path.extname(name).toLowerCase()] || "application/octet-stream" }));
      }
      body = form;
    } else if (this.payload !== undefined && this.method !== "GET") {
      headers.set("content-type", "application/json");
      body = JSON.stringify(this.payload);
    }

    const req = new NextRequest(u.href, { method: this.method, headers, body });
    const handler = require(found.file)[this.method];
    if (!handler) return { status: 405, body: { success: false, errorMessage: "Method not allowed" }, headers: new Headers() };
    const res = await handler(req, { params: Promise.resolve(found.params) });

    const text = await res.text();
    let parsed = {};
    try { parsed = text ? JSON.parse(text) : {}; } catch { parsed = { text }; }

    // remember a freshly issued session under its display hint
    const cookie = (res.headers.getSetCookie?.() || []).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
    const value = cookie && cookie.split(";")[0].slice(SESSION_COOKIE.length + 1);
    const hint = parsed?.resultObject?.token;
    if (value && hint) jar.set(hint, value);

    return { status: res.status, statusCode: res.status, body: parsed, headers: res.headers, text };
  }
  then(resolve, reject) { return this.run().then(resolve, reject); }
}

const request = {
  get: (url) => new Test("GET", url),
  post: (url) => new Test("POST", url),
  put: (url) => new Test("PUT", url),
  delete: (url) => new Test("DELETE", url),
  patch: (url) => new Test("PATCH", url),
};

module.exports = { request };
