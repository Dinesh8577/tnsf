// Customer wishlist on the account: one list shared by the website (cookie) and the mobile app (bearer token).
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;
const { Customer } = require("../../src/app/api/models/User");
const { createCustomer } = require("./helpers/customers");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const URL = "/api/shop/account/wishlist";
const app = (method, url, token) => request[method](url).set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${token}`);
const web = (method, url, cookie) => request[method](url).set("Cookie", cookie);
const product = (wpId, slug, extra = {}) => ({ wpId, slug, name: slug, type: "simple", price: 5000, regularPrice: 5000, inStock: true, isActive: true, categories: [], images: [], variations: [], attributes: [], ...extra });
let token;
let cookie;

beforeAll(async () => {
  await testSetup.setup();
  await SiteProduct.create([product(701, "book-a"), product(702, "book-b"), product(703, "hidden-book", { isActive: false })]);
  await createCustomer({ wpId: 71, email: "wish@example.com", login: "wisher", passwordHash: bcrypt.hashSync("Wish-pass-123", 4) });
  const signIn = (r) => r.send({ username: "wisher", password: "Wish-pass-123" });
  token = (await signIn(request.post("/api/shop/account/login").set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${process.env.MOBILE_APP_TOKEN}`))).body.data.token;
  const browser = await signIn(request.post("/api/shop/account/login"));
  cookie = browser.headers.getSetCookie().find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`)).split(";")[0];
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("signed out", () => {
  it("GET answers an empty list without an error, so any page can ask", async () => {
    const res = await request.get(URL);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ signedIn: false, items: [] });
  });
  it("cannot save or remove", async () => {
    expect((await request.post(URL).send({ slug: "book-a" })).status).toBe(401);
    expect((await request.delete(`${URL}/book-a`)).status).toBe(401);
  });
});

describe("one list for the app and the website", () => {
  it("saves from the app and shows it on the website", async () => {
    const res = await app("post", URL, token).send({ slug: "book-a" });
    expect(res.status).toBe(200);
    expect(res.body.data.items.map((p) => p.slug)).toEqual(["book-a"]);
    const site = await web("get", URL, cookie);
    expect(site.body.data.signedIn).toBe(true);
    expect(site.body.data.items).toEqual([expect.objectContaining({ slug: "book-a", price: 5000, inStock: true, hasOptions: false })]);
  });

  it("merges a device list sent after sign-in, skipping duplicates and products not on sale", async () => {
    const res = await web("post", URL, cookie).send({ slugs: ["book-a", "book-b", "hidden-book", "no-such-book"] });
    expect(res.status).toBe(200);
    expect(res.body.data.items.map((p) => p.slug)).toEqual(["book-a", "book-b"]);
    expect((await Customer.findOne({ login: "wisher" }).lean()).wishlist).toEqual(["book-a", "book-b"]);
  });

  it("removes on the website and the app sees it gone", async () => {
    expect((await web("delete", `${URL}/book-a`, cookie)).status).toBe(200);
    expect((await app("get", URL, token)).body.data.items.map((p) => p.slug)).toEqual(["book-b"]);
    expect((await app("delete", `${URL}/book-a`, token)).status).toBe(200); // removing again is fine
  });

  it("hides a saved product once it is taken off sale", async () => {
    await SiteProduct.updateOne({ slug: "book-b" }, { isActive: false });
    expect((await app("get", URL, token)).body.data.items).toEqual([]);
    await SiteProduct.updateOne({ slug: "book-b" }, { isActive: true });
  });
});

describe("validation", () => {
  it("rejects a missing product, an unknown one and oversized input", async () => {
    expect((await app("post", URL, token).send({})).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: { $ne: null } })).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: "no-such-book" })).status).toBe(404);
    expect((await app("post", URL, token).send({ slug: "x".repeat(201) })).status).toBe(400);
    expect((await app("post", URL, token).send({ slugs: Array.from({ length: 101 }, (_, i) => `s${i}`) })).status).toBe(400);
  });

  it("caps the list at 100 products", async () => {
    await Customer.updateOne({ login: "wisher" }, { wishlist: Array.from({ length: 100 }, (_, i) => `old-${i}`) });
    const res = await app("post", URL, token).send({ slug: "book-a" });
    expect(res.status).toBe(400);
    expect(res.body.errorMessage).toMatch(/up to 100/);
  });
});
