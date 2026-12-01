// Website customers: sign-in with old WordPress hashes, registration, session cookie, and account updates.
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const { Customer } = require("../../src/app/api/models/User");
const { createCustomer } = require("./helpers/customers");
const SiteOrder = require("../../src/app/api/models/SiteOrder").default;
const { verifyWordPressPassword } = require("../../src/app/api/utils/wpPassword");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

// Published test vector of the portable phpass hash used by WordPress before 6.8 (password "test12345").
const PHPASS = "$P$9IQRaTwmfeRo7ud9Fh4E2PdI0S3r.L0";
const wp68 = (pw) => "$wp" + bcrypt.hashSync(crypto.createHmac("sha384", "wp-sha384").update(pw).digest("base64"), 4);

const post = (url, body, cookie) => {
  const r = request.post(url).send(body);
  return cookie ? r.set("Cookie", cookie) : r;
};
const cookieOf = (res) => (res.headers.getSetCookie ? res.headers.getSetCookie() : []).find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`));

beforeAll(async () => {
  await testSetup.setup();
  await createCustomer({ wpId: 11, email: "old@example.com", login: "oldhand", legacyPassword: { algo: "phpass", hash: PHPASS } });
  await createCustomer({ wpId: 12, email: "new68@example.com", login: "new68", legacyPassword: { algo: "wp-bcrypt", hash: wp68("Sup3r-secret") } });
  // A staff account of the old site: imported switched off, so it can never sign in to the shop.
  await createCustomer({ wpId: 13, email: "staff@example.com", login: "staff", isActive: false });
  await createCustomer({ wpId: 14, email: "nopass@example.com", login: "nopass" });
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("WordPress password hashes", () => {
  it("verifies the portable phpass hash", async () => {
    expect(await verifyWordPressPassword("test12345", PHPASS)).toBe(true);
    expect(await verifyWordPressPassword("test12346", PHPASS)).toBe(false);
  });
  it("verifies the WordPress 6.8 bcrypt hash", async () => {
    expect(await verifyWordPressPassword("Sup3r-secret", wp68("Sup3r-secret"))).toBe(true);
    expect(await verifyWordPressPassword("nope", wp68("Sup3r-secret"))).toBe(false);
  });
});

describe("customer login", () => {
  it("signs in with an old phpass password, sets an HttpOnly cookie and replaces the old hash", async () => {
    const res = await post("/api/shop/account/login", { username: "old@example.com", password: "test12345" });
    expect(res.status).toBe(200);
    const cookie = cookieOf(res);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=strict/i);
    expect(res.body.data.token).toBeUndefined(); // the browser gets the session only as the HttpOnly cookie
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|legacyPassword|\$P\$/);
    const c = await Customer.findOne({ wpId: 11 }).select("+passwordHash +legacyPassword");
    expect(c.passwordHash).toBeTruthy();
    expect(c.legacyPassword).toBeUndefined();
    // The same password keeps working through the new hash, by user name too.
    expect((await post("/api/shop/account/login", { username: "OLDHAND", password: "test12345" })).status).toBe(200);
  });

  it("accepts a WordPress 6.8 hash", async () => {
    expect((await post("/api/shop/account/login", { username: "new68@example.com", password: "Sup3r-secret" })).status).toBe(200);
  });

  it("gives the same answer for a wrong password, an unknown account, a staff account and an account without a password", async () => {
    const bodies = [];
    for (const username of ["old@example.com", "ghost@example.com", "staff@example.com", "nopass@example.com"]) {
      const res = await post("/api/shop/account/login", { username, password: "wrong-password" });
      expect(res.status).toBe(401);
      bodies.push(res.body.errorMessage);
    }
    expect(new Set(bodies).size).toBe(1);
  });

  it("does not let a staff member in with an old password hash", async () => {
    await Customer.updateOne({ wpId: 13 }, { $set: { legacyPassword: { algo: "phpass", hash: PHPASS } } });
    expect((await post("/api/shop/account/login", { username: "staff@example.com", password: "test12345" })).status).toBe(401);
  });
});

describe("registration and account", () => {
  let cookie;
  it("registers, signs in and stores only a bcrypt hash", async () => {
    const res = await post("/api/shop/account/register", { username: "asha", email: "Asha@Example.com", password: "correct horse" });
    expect(res.status).toBe(201);
    cookie = cookieOf(res).split(";")[0];
    const c = await Customer.findOne({ login: "asha" }).select("+passwordHash");
    expect(c.email).toBe("asha@example.com");
    expect(c.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(c.wpId).toBeGreaterThan(10000000);
  });

  it("still registers when the browser autofilled extra fields", async () => {
    const reg = (body, ip) => request.post("/api/shop/account/register").set("x-forwarded-for", ip).send(body);
    const res = await reg({ username: "autofill", email: "autofill@example.com", password: "correct horse", website: "https://my-blog.example", tnsf_hp_7c2e: "autofill@example.com" }, "10.8.0.1");
    expect(res.status).toBe(201);
    expect(res.body.data.customer.email).toBe("autofill@example.com");
    expect(await Customer.exists({ email: "autofill@example.com" })).toBeTruthy();
  });

  it("rejects duplicates and weak input", async () => {
    expect((await post("/api/shop/account/register", { email: "asha@example.com", password: "another long one" })).status).toBe(409);
    expect((await post("/api/shop/account/register", { username: "asha", email: "x@example.com", password: "another long one" })).status).toBe(409);
    expect((await post("/api/shop/account/register", { email: "bad", password: "another long one" })).status).toBe(400);
    expect((await post("/api/shop/account/register", { email: "y@example.com", password: "short" })).status).toBe(400);
  });

  it("recognises the cookie and refuses requests without it", async () => {
    expect((await request.get("/api/shop/account/me").set("Cookie", cookie)).body.data.customer.email).toBe("asha@example.com");
    expect((await request.get("/api/shop/account/me")).body.data.customer).toBeNull();
    expect((await request.get("/api/shop/account/orders")).status).toBe(401);
  });

  it("does not accept garbage as a customer session", async () => {
    expect((await request.get("/api/shop/account/me").set("Cookie", `${CUSTOMER_COOKIE}=garbage`)).body.data.customer).toBeNull();
  });

  it("lists only the customer's own orders", async () => {
    const me = await Customer.findOne({ login: "asha" });
    await SiteOrder.create([
      { wpId: 30001, number: "30001", status: "processing", total: 6000, userId: me._id, items: [{ name: "Book", quantity: 1, subtotal: 6000, total: 6000, options: {} }], payment: {} },
      { wpId: 30002, number: "30002", status: "completed", total: 9000, customerEmail: "someone-else@example.com", items: [], payment: {} },
    ]);
    const res = await request.get("/api/shop/account/orders").set("Cookie", cookie);
    expect(res.body.data.orders.map((o) => o.number)).toEqual(["30001"]);
  });

  it("saves the display name the customer chooses, with WooCommerce's rules", async () => {
    const put = (extra) => request.put("/api/shop/account/me").set("Cookie", cookie).send({ firstName: "Asha", lastName: "K", email: "asha@example.com", ...extra });
    expect((await put({ displayName: " " })).body.errorMessage).toBe("Display name is a required field.");
    expect((await put({ displayName: "someone@example.com" })).body.errorMessage).toBe("Display name cannot be changed to email address due to privacy concern.");
    expect((await put({ displayName: "asha@example.com" })).status).toBe(200);
    const ok = await put({ displayName: "  Asha the reader  " });
    expect(ok.status).toBe(200);
    expect(ok.body.data.customer.displayName).toBe("Asha the reader");
    expect((await Customer.findOne({ login: "asha" })).displayName).toBe("Asha the reader");
  });

  it("needs the current password to change the password, then signs old sessions out", async () => {
    const body = { firstName: "Asha", lastName: "K", displayName: "Asha K", email: "asha@example.com", newPassword: "brand new pass" };
    expect((await request.put("/api/shop/account/me").set("Cookie", cookie).send({ ...body, currentPassword: "wrong" })).status).toBe(403);
    await new Promise((r) => setTimeout(r, 1100));
    const ok = await request.put("/api/shop/account/me").set("Cookie", cookie).send({ ...body, currentPassword: "correct horse" });
    expect(ok.status).toBe(200);
    expect((await request.get("/api/shop/account/me").set("Cookie", cookie)).body.data.customer).toBeNull(); // old session revoked
    const fresh = cookieOf(ok).split(";")[0];
    expect((await request.get("/api/shop/account/me").set("Cookie", fresh)).body.data.customer.firstName).toBe("Asha");
    expect((await post("/api/shop/account/login", { username: "asha@example.com", password: "brand new pass" })).status).toBe(200);
  });

  it("logs out by clearing the cookie", async () => {
    const res = await post("/api/shop/account/logout", {});
    expect(cookieOf(res)).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);
  });
});
