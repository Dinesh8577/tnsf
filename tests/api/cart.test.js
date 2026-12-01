// Customer cart on the account: one cart shared by the website (cookie) and the mobile app (bearer token), priced from
// the database.
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;
const { createCustomer } = require("./helpers/customers");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const URL = "/api/shop/account/cart";
const app = (method, url, token) => request[method](url).set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${token}`);
const web = (method, url, cookie) => request[method](url).set("Cookie", cookie);
const product = (wpId, slug, extra = {}) => ({ wpId, slug, name: slug, type: "simple", price: 5000, regularPrice: 5000, inStock: true, isActive: true, categories: [], images: [{ src: "/uploads/x.jpg", alt: "" }], variations: [], attributes: [], ...extra });
const keys = (res) => res.body.data.items.map((i) => `${i.key}x${i.qty}`);
let token;
let cookie;

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://shop.example";
  await testSetup.setup();
  await SiteProduct.create([
    product(801, "pen"),
    product(802, "exam", {
      type: "variable", price: 10000,
      attributes: [{ name: "pa_class", options: [{ name: "4 to 5", slug: "4-5" }, { name: "6 to 8", slug: "6-8" }] }],
      variations: [{ wpId: 8021, attributes: { pa_class: "4-5" }, price: 10000, inStock: true }, { wpId: 8022, attributes: { pa_class: "6-8" }, price: 20000, inStock: true }],
    }),
    product(803, "gone", { isActive: false }),
  ]);
  await createCustomer({ wpId: 81, email: "cart@example.com", login: "carter", passwordHash: bcrypt.hashSync("Cart-pass-123", 4) });
  const signIn = (r) => r.send({ username: "carter", password: "Cart-pass-123" });
  token = (await signIn(request.post("/api/shop/account/login").set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${process.env.MOBILE_APP_TOKEN}`))).body.data.token;
  cookie = (await signIn(request.post("/api/shop/account/login"))).headers.getSetCookie().find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`)).split(";")[0];
});
afterAll(async () => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
  await testSetup.teardown();
});

describe("signed out", () => {
  it("GET answers an empty cart without an error, so any page can ask", async () => {
    const res = await request.get(URL);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ signedIn: false, items: [], count: 0, subtotal: 0 });
  });
  it("cannot change a cart", async () => {
    expect((await request.post(URL).send({ slug: "pen" })).status).toBe(401);
    expect((await request.put(URL).send({ slug: "pen", qty: 2 })).status).toBe(401);
    expect((await request.delete(URL)).status).toBe(401);
    expect((await request.delete(`${URL}/pen`)).status).toBe(401);
  });
});

describe("one cart for the app and the website", () => {
  it("adds from the app (quantities add up) and the website sees it with server prices", async () => {
    await app("post", URL, token).send({ slug: "pen" });
    const res = await app("post", URL, token).send({ slug: "pen", qty: 2, price: 1 });
    expect(keys(res)).toEqual(["penx3"]);
    const site = await web("get", URL, cookie);
    expect(site.body.data).toMatchObject({ signedIn: true, count: 3, subtotal: 15000 });
    expect(site.body.data.items[0]).toMatchObject({ name: "pen", price: 5000, lineTotal: 15000, image: "https://shop.example/uploads/x.jpg", inStock: true });
  });

  it("keeps each option of a product as its own line, with its label and price", async () => {
    await web("post", URL, cookie).send({ slug: "exam", variationId: 8021 });
    const res = await web("post", URL, cookie).send({ slug: "exam", variationId: 8022, qty: 2 });
    expect(keys(res)).toEqual(["penx3", "exam#8021x1", "exam#8022x2"]);
    expect(res.body.data.items[2]).toMatchObject({ variationLabel: "Class: 6 to 8", price: 20000, lineTotal: 40000 });
    expect(res.body.data.subtotal).toBe(15000 + 10000 + 40000);
  });

  it("sets a quantity, and 0 removes the line", async () => {
    expect(keys(await app("put", URL, token).send({ slug: "exam", variationId: 8022, qty: 5 }))).toEqual(["penx3", "exam#8021x1", "exam#8022x5"]);
    expect(keys(await app("put", URL, token).send({ slug: "exam", variationId: 8021, qty: 0 }))).toEqual(["penx3", "exam#8022x5"]);
    expect((await app("put", URL, token).send({ slug: "exam", variationId: 8021, qty: 1 })).status).toBe(404);
  });

  it("merges a device cart after sign-in: the larger quantity wins, products off sale are skipped", async () => {
    const res = await web("post", URL, cookie).send({ items: [{ slug: "pen", qty: 1 }, { slug: "exam", variationId: 8021, qty: 2 }, { slug: "gone", qty: 1 }, { slug: "exam" }] });
    expect(res.status).toBe(200);
    expect(keys(res)).toEqual(["penx3", "exam#8022x5", "exam#8021x2"]);
  });

  it("removes one option, then a whole product, then empties the cart", async () => {
    expect(keys(await app("delete", `${URL}/exam?variationId=8021`, token))).toEqual(["penx3", "exam#8022x5"]);
    expect(keys(await web("delete", `${URL}/exam`, cookie))).toEqual(["penx3"]);
    expect((await web("delete", `${URL}/exam`, cookie)).status).toBe(200); // removing again is fine
    const res = await app("delete", URL, token);
    expect(res.body.data).toMatchObject({ items: [], count: 0, subtotal: 0 });
  });

  it("drops a line once its product is taken off sale", async () => {
    await app("post", URL, token).send({ slug: "pen" });
    await SiteProduct.updateOne({ slug: "pen" }, { isActive: false });
    expect((await app("get", URL, token)).body.data.items).toEqual([]);
    await SiteProduct.updateOne({ slug: "pen" }, { isActive: true });
  });
});

describe("validation", () => {
  it("rejects bad products, options and quantities", async () => {
    expect((await app("post", URL, token).send({})).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: { $ne: null } })).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: "gone" })).status).toBe(404);
    expect((await app("post", URL, token).send({ slug: "exam" })).status).toBe(400); // options must be chosen
    expect((await app("post", URL, token).send({ slug: "exam", variationId: 9999 })).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: "pen", qty: 100 })).status).toBe(400);
    expect((await app("post", URL, token).send({ slug: "pen", qty: "lots" })).status).toBe(400);
    expect((await app("put", URL, token).send({ slug: "pen" })).status).toBe(400);
    expect((await app("delete", `${URL}/pen?variationId=abc`, token)).status).toBe(400);
    expect((await app("post", URL, token).send({ items: Array.from({ length: 51 }, () => ({ slug: "pen" })) })).status).toBe(400);
  });

  it("caps a line at 99", async () => {
    await app("delete", URL, token);
    await app("post", URL, token).send({ slug: "pen", qty: 90 });
    expect(keys(await app("post", URL, token).send({ slug: "pen", qty: 20 }))).toEqual(["penx99"]);
  });
});
