// Website customers: "Lost your password?" (request a link) and setting a new password from that link.
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const { Customer } = require("../../src/app/api/models/User");
const { createCustomer } = require("./helpers/customers");
const { CustomerService } = require("../../src/app/api/services/customerService");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const LOST = "/api/shop/account/lost-password";
const RESET = "/api/shop/account/reset-password";
const INVALID = "This key is invalid or has already been used. Please reset your password again if needed.";
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const cookieOf = (res) => (res.headers.getSetCookie ? res.headers.getSetCookie() : []).find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`));

/** Gives the customer a known reset key directly, as if the e-mail had been sent. */
async function giveKey(email, { expiresInMs = 60 * 60 * 1000 } = {}) {
  const key = crypto.randomBytes(32).toString("hex");
  await Customer.updateOne({ email }, { resetKeyHash: sha256(key), resetKeyExpires: new Date(Date.now() + expiresInMs) });
  const c = await Customer.findOne({ email });
  return { id: String(c._id), key };
}

beforeAll(async () => {
  await testSetup.setup();
  await createCustomer({ wpId: 21, email: "reader@example.com", login: "ReaderOne", passwordHash: bcrypt.hashSync("Old-password-1", 4) });
  await createCustomer({ wpId: 22, email: "imported@example.com", login: "imported" });
  // A staff account of the old site: imported switched off.
  await createCustomer({ wpId: 23, email: "editor@example.com", login: "editor", isActive: false });
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("POST /api/shop/account/lost-password", () => {
  it("asks for a user name or e-mail", async () => {
    const res = await request.post(LOST).send({ user_login: "  " });
    expect(res.status).toBe(400);
    expect(res.body.errorMessage).toBe("Enter a username or email address.");
  });

  it("answers the same for an unknown account and stores nothing", async () => {
    const res = await request.post(LOST).send({ user_login: "nobody@example.com" });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Password reset email has been sent.");
    expect(await Customer.countDocuments({ resetKeyHash: { $exists: true } })).toBe(0);
  });

  it("never issues a link for a staff account", async () => {
    const res = await request.post(LOST).send({ user_login: "editor@example.com" });
    expect(res.status).toBe(200);
    const c = await Customer.findOne({ email: "editor@example.com" }).select("+resetKeyHash");
    expect(c.resetKeyHash).toBeUndefined();
  });

  it("stores only a hash of a 24-hour key, found by user name in any case", async () => {
    const res = await request.post(LOST).send({ user_login: "readerone" });
    expect(res.status).toBe(200);
    const c = await Customer.findOne({ email: "reader@example.com" }).select("+resetKeyHash");
    expect(c.resetKeyHash).toMatch(/^[a-f0-9]{64}$/);
    const hours = (c.resetKeyExpires.getTime() - Date.now()) / 3600000;
    expect(hours).toBeGreaterThan(23.9);
    expect(hours).toBeLessThanOrEqual(24);
  });

  it("treats a user name with RegExp characters as plain text", async () => {
    const res = await request.post(LOST).send({ user_login: ".*" });
    expect(res.status).toBe(200);
    const c = await Customer.findOne({ email: "imported@example.com" }).select("+resetKeyHash");
    expect(c.resetKeyHash).toBeUndefined();
  });

  it("slows down repeated requests from one address", async () => {
    let status = 200;
    for (let i = 0; i < 10 && status !== 429; i++) status = (await request.post(LOST).send({ user_login: `someone${i}@example.com` })).status;
    expect(status).toBe(429);
  });
});

describe("POST /api/shop/account/reset-password", () => {
  it("rejects a malformed, wrong or expired link", async () => {
    const { id, key } = await giveKey("reader@example.com");
    for (const body of [{ id: "nope", key }, { id, key: "a".repeat(64) }, { id, key: key.slice(0, 10) }]) {
      const res = await request.post(RESET).send({ ...body, password_1: "New-password-1", password_2: "New-password-1" });
      expect(res.status).toBe(400);
      expect(res.body.errorMessage).toBe(INVALID);
    }
    const expired = await giveKey("reader@example.com", { expiresInMs: -1000 });
    expect(await CustomerService.isResetKeyValid(expired.id, expired.key)).toBe(false);
    const res = await request.post(RESET).send({ ...expired, password_1: "New-password-1", password_2: "New-password-1" });
    expect(res.status).toBe(400);
  });

  it("checks the two passwords match and are long enough", async () => {
    const link = await giveKey("reader@example.com");
    const mismatch = await request.post(RESET).send({ ...link, password_1: "New-password-1", password_2: "New-password-2" });
    expect(mismatch.status).toBe(400);
    expect(mismatch.body.errorMessage).toBe("Passwords do not match.");
    const short = await request.post(RESET).send({ ...link, password_1: "short", password_2: "short" });
    expect(short.status).toBe(400);
    expect(await CustomerService.isResetKeyValid(link.id, link.key)).toBe(true);
  });

  it("sets the password, uses the link up and signs out older sessions", async () => {
    const login = await request.post("/api/shop/account/login").send({ username: "reader@example.com", password: "Old-password-1" });
    expect(login.status).toBe(200);
    const oldCookie = cookieOf(login).split(";")[0];
    await new Promise((r) => setTimeout(r, 1100)); // session times are in whole seconds

    const link = await giveKey("reader@example.com");
    const res = await request.post(RESET).send({ ...link, password_1: "Brand-new-pass-1", password_2: "Brand-new-pass-1" });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Your password has been reset successfully.");

    const again = await request.post(RESET).send({ ...link, password_1: "Another-pass-1", password_2: "Another-pass-1" });
    expect(again.status).toBe(400);
    expect(again.body.errorMessage).toBe(INVALID);

    const me = await request.get("/api/shop/account/me").set("Cookie", oldCookie);
    expect(me.body.data.customer).toBeNull();
    expect((await request.post("/api/shop/account/login").send({ username: "reader@example.com", password: "Old-password-1" })).status).toBe(401);
    expect((await request.post("/api/shop/account/login").send({ username: "ReaderOne", password: "Brand-new-pass-1" })).status).toBe(200);
  });

  it("lets an imported customer without a password set one", async () => {
    const link = await giveKey("imported@example.com");
    expect((await request.post(RESET).send({ ...link, password_1: "First-pass-123", password_2: "First-pass-123" })).status).toBe(200);
    expect((await request.post("/api/shop/account/login").send({ username: "imported", password: "First-pass-123" })).status).toBe(200);
  });
});
