// Website customers: the billing address (one) and saved shipping addresses (several, one default) in My account → Addresses.
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const { Customer } = require("../../src/app/api/models/User");
const UserAddress = require("../../src/app/api/models/UserAddress").default;
const { createCustomer } = require("./helpers/customers");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const BILLING = (type) => `/api/shop/account/address/${type}`;
const ADDRESSES = "/api/shop/account/addresses";
const ADDRESS = { firstName: "Asha", lastName: "K", company: "", address1: "12 Lake Road", address2: "Flat 3", city: "Chennai", state: "Tamil Nadu", postcode: "600086" };
let cookie;
let otherCookie;

const signIn = async (username, password) => {
  const login = await request.post("/api/shop/account/login").send({ username, password });
  return (login.headers.getSetCookie ? login.headers.getSetCookie() : []).find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`)).split(";")[0];
};

beforeAll(async () => {
  await testSetup.setup();
  await createCustomer({ wpId: 31, email: "addr@example.com", login: "addr", passwordHash: bcrypt.hashSync("Addr-pass-123", 4) });
  await createCustomer({ wpId: 32, email: "other@example.com", login: "other", passwordHash: bcrypt.hashSync("Other-pass-123", 4) });
  cookie = await signIn("addr", "Addr-pass-123");
  otherCookie = await signIn("other", "Other-pass-123");
});
afterAll(async () => {
  await testSetup.teardown();
});
beforeEach(async () => {
  await UserAddress.deleteMany({});
});

const as = (c, method, url) => request[method](url).set("Cookie", c);

describe("billing address", () => {
  it("needs a signed-in customer", async () => {
    expect((await request.put(BILLING("billing")).send(ADDRESS)).status).toBe(401);
  });

  it("rejects an unknown address type, and points shipping to the addresses endpoint", async () => {
    expect((await as(cookie, "put", BILLING("work")).send(ADDRESS)).status).toBe(400);
    const res = await as(cookie, "put", BILLING("shipping")).send(ADDRESS);
    expect(res.status).toBe(400);
    expect(res.body.errorMessage).toContain("/api/shop/account/addresses");
  });

  it("checks the required fields and formats", async () => {
    const put = (body) => as(cookie, "put", BILLING("billing")).send({ phone: "9876543210", email: "addr@example.com", ...body });
    expect((await put({ ...ADDRESS, firstName: "" })).body.errorMessage).toBe("First name is required.");
    expect((await put({ ...ADDRESS, city: "" })).status).toBe(400);
    expect((await put({ ...ADDRESS, postcode: "1" })).body.errorMessage).toBe("Please enter a valid PIN code.");
    expect((await put({ ...ADDRESS, phone: "abc" })).body.errorMessage).toBe("Please provide a valid phone number.");
    expect((await put({ ...ADDRESS, email: "nope" })).body.errorMessage).toBe("Please provide a valid email address.");
  });

  it("saves the billing address with phone and e-mail, and ignores other fields", async () => {
    const res = await as(cookie, "put", BILLING("billing")).send({ ...ADDRESS, phone: "98765 43210", email: "Billing@Example.com", isCustomer: false, wpId: 1 });
    expect(res.status).toBe(200);
    expect(res.body.data.customer.billing).toMatchObject({ firstName: "Asha", city: "Chennai", postcode: "600086", phone: "98765 43210", email: "billing@example.com" });
    expect(res.body.data.customer.shipping).toBeUndefined();
    // The answer carries every address: this billing address and the saved shipping addresses.
    expect(res.body.data.billing).toMatchObject({ city: "Chennai", phone: "98765 43210" });
    expect(res.body.data.shipping).toEqual([]);
    const c = await Customer.findOne({ email: "addr@example.com" }).lean();
    expect(c).toMatchObject({ isCustomer: true, wpId: 31 });
  });
});

describe("shipping addresses", () => {
  it("needs a signed-in customer", async () => {
    expect((await request.get(ADDRESSES)).status).toBe(401);
    expect((await request.post(ADDRESSES).send(ADDRESS)).status).toBe(401);
  });

  it("answers the billing address together with the shipping addresses", async () => {
    await as(cookie, "put", BILLING("billing")).send({ ...ADDRESS, city: "Coimbatore", postcode: "641001", phone: "9876543210", email: "addr@example.com" });
    await as(cookie, "post", ADDRESSES).send(ADDRESS);
    const res = await as(cookie, "get", ADDRESSES);
    expect(res.status).toBe(200);
    expect(res.body.data.billing).toMatchObject({ city: "Coimbatore", email: "addr@example.com" });
    expect(res.body.data.shipping).toEqual([expect.objectContaining({ city: "Chennai", isDefault: true })]);
    expect(res.body.data.addresses).toBeUndefined();
  });

  it("keeps several addresses; the first is the default and a later one can take over", async () => {
    const first = await as(cookie, "post", ADDRESSES).send(ADDRESS);
    expect(first.status).toBe(201);
    expect(first.body.data.shipping).toEqual([expect.objectContaining({ city: "Chennai", country: "IN", isDefault: true })]);

    const second = await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, city: "Madurai", postcode: "625001" });
    expect(second.body.data.shipping.map((a) => [a.city, a.isDefault])).toEqual([["Chennai", true], ["Madurai", false]]);

    const madurai = second.body.data.shipping.find((a) => a.city === "Madurai");
    const made = await as(cookie, "put", `${ADDRESSES}/${madurai.id}`).send({ ...ADDRESS, city: "Madurai", postcode: "625001", isDefault: true });
    expect(made.body.data.shipping.map((a) => [a.city, a.isDefault])).toEqual([["Madurai", true], ["Chennai", false]]);
  });

  it("cleans the input: trims, caps, fixes the country and drops contact details and ownership fields", async () => {
    const res = await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, address1: `  ${"x".repeat(400)}  `, country: "US", phone: "9876543210", userId: "000000000000000000000000", isDeleted: true });
    expect(res.status).toBe(201);
    const [a] = await UserAddress.find().lean();
    expect(a.address1).toHaveLength(150);
    expect(a.country).toBe("IN");
    expect(a.phone).toBeUndefined();
    expect(a.isDeleted).toBe(false);
    expect(String(a.userId)).toBe(String((await Customer.findOne({ email: "addr@example.com" }))._id));
    expect((await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, postcode: "1" })).body.errorMessage).toBe("Please enter a valid PIN code.");
  });

  it("never shows or changes another customer's address", async () => {
    const mine = (await as(cookie, "post", ADDRESSES).send(ADDRESS)).body.data.shipping[0];
    expect((await as(otherCookie, "get", ADDRESSES)).body.data.shipping).toEqual([]);
    expect((await as(otherCookie, "put", `${ADDRESSES}/${mine.id}`).send({ ...ADDRESS, city: "Hijacked" })).status).toBe(404);
    expect((await as(otherCookie, "delete", `${ADDRESSES}/${mine.id}`)).status).toBe(404);
    expect((await as(cookie, "put", `${ADDRESSES}/not-an-id`).send(ADDRESS)).status).toBe(404);
    expect((await UserAddress.findById(mine.id).lean()).city).toBe("Chennai");
  });

  it("hides a deleted address but keeps it, and passes the default to the newest one left", async () => {
    await as(cookie, "post", ADDRESSES).send(ADDRESS);
    const list = (await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, city: "Salem", postcode: "636001" })).body.data.shipping;
    const chennai = list.find((a) => a.city === "Chennai");
    const res = await as(cookie, "delete", `${ADDRESSES}/${chennai.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.shipping.map((a) => [a.city, a.isDefault])).toEqual([["Salem", true]]);
    expect(await UserAddress.findById(chennai.id).lean()).toMatchObject({ isDeleted: true, isDefault: false });
    expect((await as(cookie, "put", `${ADDRESSES}/${chennai.id}`).send(ADDRESS)).status).toBe(404);
  });

  it("caps the number of saved addresses", async () => {
    const userId = (await Customer.findOne({ email: "addr@example.com" }))._id;
    await UserAddress.insertMany(Array.from({ length: 20 }, (_, i) => ({ ...ADDRESS, address1: `${i} Road`, userId })));
    expect((await as(cookie, "post", ADDRESSES).send(ADDRESS)).status).toBe(409);
  });
});

describe("POST addresses with a type", () => {
  it("defaults to a shipping address", async () => {
    const res = await as(cookie, "post", ADDRESSES).send(ADDRESS);
    expect(res.status).toBe(201);
    expect(res.body.data.shipping).toHaveLength(1);
  });

  it("billing replaces the billing address only; the e-mail defaults to the account's", async () => {
    const res = await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, type: "billing", address1: "1 Billing St", phone: "9876543210" });
    expect(res.status).toBe(201);
    expect(res.body.data.billing.address1).toBe("1 Billing St");
    expect(res.body.data.billing.email).toBe("addr@example.com");
    expect(res.body.data.shipping).toHaveLength(0);
  });

  it("both saves the billing address and a default shipping address", async () => {
    const res = await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, type: "both", address1: "2 Both St", phone: "9876543210" });
    expect(res.status).toBe(201);
    expect(res.body.data.billing.address1).toBe("2 Both St");
    expect(res.body.data.shipping).toHaveLength(1);
    expect(res.body.data.shipping[0]).toMatchObject({ address1: "2 Both St", isDefault: true });
  });

  it("billing and both need a phone; unknown types are refused", async () => {
    expect((await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, type: "both" })).status).toBe(400);
    expect((await UserAddress.countDocuments({ isDeleted: false }))).toBe(0);
    expect((await as(cookie, "post", ADDRESSES).send({ ...ADDRESS, type: "home" })).status).toBe(400);
  });
});
