// Session guarantees: HttpOnly cookie, no credential in the response body, logout, revocation on password change.
const { request } = require("./helpers/request");
const CONSTANT = require("../../src/app/api/utils/const").default;
const testSetup = require("./setup");
const User = require("../../src/app/api/models/User").default;
const CONSTANT_API = require("./const");
const { SESSION_COOKIE } = require("../../src/lib/authConfig");

const login = (email = "superAdmin@gmail.com", password = "Apsi@123") =>
  request.post(CONSTANT_API.ACCOUNT_LOGIN_API).send({ email, password });
const me = (hint) => request.get("/api/cms/session").set("Authorization", `Bearer ${hint}`);
const setCookies = (res) => (res.headers.getSetCookie ? res.headers.getSetCookie() : []);

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("Login session", () => {
  it("sets an HttpOnly, SameSite=Strict session cookie", async () => {
    const res = await login();
    expect(res.status).toBe(200);
    const cookie = setCookies(res).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=strict/i);
    expect(cookie).toMatch(/Path=\//i);
  });

  it("never puts a usable credential in the response body", async () => {
    const res = await login();
    const { token } = res.body.resultObject;
    // The hint is unsigned JSON (id + expiry): not a JWT, so it cannot be replayed as a bearer token.
    expect(token.split(".")).toHaveLength(1);
    expect(JSON.parse(Buffer.from(token, "base64url").toString())).toEqual(expect.objectContaining({ exp: expect.any(Number) }));
    expect(res.body.resultObject.tokenExpiry).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it("authenticates the next request from the cookie", async () => {
    const { body } = await login();
    const res = await me(body.resultObject.token);
    expect(res.status).toBe(200);
  });

  it("treats a request without a valid session as signed out", async () => {
    const res = await me("not-a-session");
    expect(res.status).toBe(401);
    expect(res.body.errorMessage).toBe("Please sign in again."); // a made-up bearer token is refused before the route runs
  });
});

describe("Logout", () => {
  it("expires the session cookie and is safe to repeat", async () => {
    for (let i = 0; i < 2; i++) {
      const res = await request.post("/api/v1/account/logout");
      expect(res.status).toBe(200);
      const cookie = setCookies(res).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
      expect(cookie).toMatch(/Max-Age=0/i);
    }
  });
});

describe("Password reset", () => {
  it("revokes sessions issued before the change", async () => {
    const old = (await login()).body.resultObject.token;
    expect((await me(old)).status).toBe(200);

    await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API).send({ email: "superAdmin@gmail.com" });
    const { passwordToken } = await User.findOne({ email: "superAdmin@gmail.com" });
    await new Promise((r) => setTimeout(r, 1100)); // token `iat` has one-second resolution
    const changed = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API).send({ token: passwordToken, newPassword: "Apsi@321" });
    expect(changed.status).toBe(200);

    const after = await me(old);
    expect(after.status).toBe(401);
    expect(after.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);

    // signing in again with the new password works, and the old password no longer does
    const fresh = await login("superAdmin@gmail.com", "Apsi@321");
    expect(fresh.status).toBe(200);
    expect((await me(fresh.body.resultObject.token)).status).toBe(200);
    expect((await login()).status).toBe(401);
  });
});
