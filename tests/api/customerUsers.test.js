// Customers are users with the CUSTOMER role: they and staff share the users collection but can never use each other's
// sign-in, and a customer never passes a staff permission check.
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const { createCustomer } = require("./helpers/customers");
const testSetup = require("./setup");
const Role = require("../../src/app/api/models/Role").default;
const UserRole = require("../../src/app/api/models/UserRole").default;
const { Customer } = require("../../src/app/api/models/User");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const STAFF_LOGIN = "/api/v1/account/login";
const SHOP_LOGIN = "/api/shop/account/login";

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  await createCustomer({ wpId: 91, email: "shopper@example.com", login: "shopper", passwordHash: bcrypt.hashSync("Shop-pass-123", 4) });
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("customer role", () => {
  it("registers a customer as a user holding the CUSTOMER role with no access rights", async () => {
    const res = await request.post("/api/shop/account/register").send({ email: "newbie@example.com", password: "Newbie-pass-1" });
    expect(res.status).toBeLessThan(300);
    const user = await Customer.findOne({ email: "newbie@example.com" }).lean();
    expect(user).toMatchObject({ isCustomer: true, login: "newbie" });
    expect(user.wpId).toBeGreaterThan(10_000_000);
    const ur = await UserRole.findOne({ userId: user._id }).lean();
    expect(ur.access).toEqual([]);
    expect(String(user.userRoleId)).toBe(String(ur._id));
    expect((await Role.findById(ur.roleId).lean()).role).toBe("CUSTOMER");
  });

  it("refuses a customer whose role was taken away", async () => {
    const user = await createCustomer({ wpId: 92, email: "norole@example.com", login: "norole", passwordHash: bcrypt.hashSync("Norole-pass-1", 4) });
    await UserRole.updateOne({ userId: user._id }, { $set: { isActive: false } });
    expect((await request.post(SHOP_LOGIN).send({ username: "norole@example.com", password: "Norole-pass-1" })).status).toBe(401);
  });

  it("does not let a registration take a staff member's e-mail", async () => {
    const res = await request.post("/api/shop/account/register").send({ email: "superadmin@gmail.com", password: "Whatever-pass-1" });
    expect(res.status).toBe(409);
  });
});

describe("staff and customers stay apart", () => {
  it("does not let staff sign in to the shop", async () => {
    expect((await request.post(SHOP_LOGIN).send({ username: "superAdmin@gmail.com", password: "Apsi@123" })).status).toBe(401);
  });

  it("does not let a customer use the staff sign-in or staff password reset", async () => {
    expect((await request.post(STAFF_LOGIN).send({ email: "shopper@example.com", password: "Shop-pass-123" })).status).toBe(401);
    expect((await request.post("/api/account/forgot-password").send({ email: "shopper@example.com" })).status).toBe(400);
  });

  it("refuses a database operator in place of the staff reset e-mail", async () => {
    expect((await request.post("/api/account/forgot-password").send({ email: { $ne: null } })).status).toBe(422);
  });

  it("does not let a signed-in customer reach the editor", async () => {
    const login = await request.post(SHOP_LOGIN).send({ username: "shopper", password: "Shop-pass-123" });
    expect(login.status).toBe(200);
    const cookie = login.headers.getSetCookie().find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`));
    expect(cookie).toBeTruthy();
    // The customer session is a different cookie with its own token audience, so the staff check treats it as signed out.
    expect((await request.get("/api/cms/session").set("Cookie", cookie)).status).toBe(401);
  });
});

