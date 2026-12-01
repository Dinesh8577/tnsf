// API reference (Swagger): only signed-in admins (site editors) may open it; the spec describes every route and method
// under src/app/api, names only endpoints that exist, and the /docs page loads it.
const fs = require("fs");
const path = require("path");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const CONSTANT_API = require("./const");

const API_ROOT = path.resolve(__dirname, "../../src/app/api");
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const DOC_ROUTES = new Set(["/api/openapi.json", "/api/docs"]);

/** Every route.ts under a folder as { path: "/api/.../{param}", methods: ["get", ...] }. */
function routesUnder(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...routesUnder(full));
    else if (entry.name === "route.ts") {
      const rel = path.relative(API_ROOT, path.dirname(full)).split(path.sep).map((s) => s.replace(/^\[(.+)\]$/, "{$1}"));
      const src = fs.readFileSync(full, "utf8");
      out.push({ path: `/api/${rel.join("/")}`, methods: METHODS.filter((m) => new RegExp(`export const ${m}\\b`).test(src)).map((m) => m.toLowerCase()) });
    }
  }
  return out;
}
const label = (m, p) => `${m.toUpperCase()} ${p}`;

let spec;
let admin;
let stateAdmin;
const login = async (email) => (await request.post(CONSTANT_API.ACCOUNT_LOGIN_API).send({ email, password: "Apsi@123" })).body.resultObject.token;
// The request helper turns a sign-in hint into the admin portal's session cookie.
const as = (hint, url) => request.get(url).set("Authorization", `Bearer ${hint}`);
afterAll(async () => { await testSetup.teardown(); });
beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = await login("superAdmin@gmail.com");
  stateAdmin = await login("stateAdminFour@gmail.com");
  const res = await as(admin, "/api/openapi.json");
  expect(res.status).toBe(200);
  spec = res.body;
});

describe("who may open the API reference", () => {
  test("nobody signed out, no app token and no customer: the spec answers 401, the page asks to sign in to the admin", async () => {
    expect((await request.get("/api/openapi.json")).status).toBe(401);
    expect((await request.get("/api/openapi.json").set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${process.env.MOBILE_APP_TOKEN}`)).status).toBe(401);
    const page = await request.get("/api/docs");
    expect(page.status).toBe(401);
    expect(page.body.text).toContain("Sign in to the admin");
    expect(page.body.text).not.toContain("SwaggerUIBundle");
  });

  test("staff without the site-editor permission cannot open it", async () => {
    expect((await as(stateAdmin, "/api/openapi.json")).status).toBe(403);
    expect((await as(stateAdmin, "/api/docs")).body.text).not.toContain("SwaggerUIBundle");
  });
});

describe("GET /api/openapi.json", () => {
  test("is an OpenAPI 3 document with the bearer, cookie and app-header schemes", () => {
    expect(spec.openapi).toMatch(/^3\./);
    expect(spec.components.securitySchemes.bearer).toMatchObject({ type: "http", scheme: "bearer" });
    expect(spec.components.securitySchemes.staffCookie).toMatchObject({ type: "apiKey", in: "cookie" });
    expect(spec.components.parameters.Client).toMatchObject({ in: "header", name: "X-TNSF-Client", required: false });
  });

  test("documents every API route and method", () => {
    const routes = routesUnder(API_ROOT).filter((r) => !DOC_ROUTES.has(r.path));
    const missing = routes.flatMap((r) => r.methods.filter((m) => !spec.paths[r.path]?.[m]).map((m) => label(m, r.path)));
    expect(missing).toEqual([]);
  });

  test("every mobile route carries the app header", () => {
    for (const [p, ops] of Object.entries(spec.paths).filter(([p]) => p.startsWith("/api/mobile/"))) {
      for (const [m, operation] of Object.entries(ops)) expect({ route: label(m, p), header: (operation.parameters ?? []).some((x) => x.$ref === "#/components/parameters/Client") }).toEqual({ route: label(m, p), header: true });
    }
  });

  test("Swagger sends the bearer token (app token or sign-in token) on every endpoint the app can call", () => {
    const missing = Object.entries(spec.paths).flatMap(([p, ops]) =>
      Object.entries(ops)
        .filter(([, o]) => (o.parameters ?? []).some((x) => x.$ref === "#/components/parameters/Client"))
        .filter(([, o]) => !(o.security ?? spec.security).some((s) => "bearer" in s))
        .map(([m]) => label(m, p))
    );
    expect(missing).toEqual([]);
  });

  test("names only endpoints that exist", () => {
    const routes = routesUnder(API_ROOT);
    const unknown = Object.entries(spec.paths).flatMap(([p, ops]) => {
      const route = routes.find((r) => r.path.replace(/\{[^}]+\}/g, "{}") === p.replace(/\{[^}]+\}/g, "{}"));
      return Object.keys(ops).filter((m) => !route?.methods.includes(m)).map((m) => label(m, p));
    });
    expect(unknown).toEqual([]);
  });
});

describe("GET /docs", () => {
  test("next.config rewrites /docs to the Swagger UI handler", () => {
    expect(fs.readFileSync(path.resolve(__dirname, "../../next.config.mjs"), "utf8")).toMatch(/source: "\/docs", destination: "\/api\/docs"/);
  });

  test("serves the Swagger UI page pointing at the spec", async () => {
    const res = await as(admin, "/api/docs");
    expect(res.status).toBe(200);
    expect(res.body.text).toContain("SwaggerUIBundle");
    expect(res.body.text).toContain('url: "/api/openapi.json"');
    expect(res.body.text).toContain(`value="app"`); // the platform switch
    expect(res.body.text).toContain(`value="web"`);
  });
});
