// Mobile app API: bearer-token sign-in for customers and staff, the catalogue and home content, and reuse of the shop and
// editor endpoints with a bearer token (never cookies).
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;
const { createCustomer } = require("./helpers/customers");
const SiteReview = require("../../src/app/api/models/SiteReview").default;
const SiteAnnouncement = require("../../src/app/api/models/SiteAnnouncement").default;
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const V1 = "/api/mobile/v1";
const app = (method, url, token) => {
  // Anonymous app calls send the app token (MOBILE_APP_TOKEN); signed-in ones the customer or staff token.
  const r = request[method](url).set("x-tnsf-client", "mobile");
  return r.set("Authorization", `Bearer ${token ?? process.env.MOBILE_APP_TOKEN}`);
};
let customerToken;
let staffToken;

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://shop.example";
  await testSetup.setup();
  await testSetup.seedDatabase();
  await SiteProduct.create([
    { wpId: 601, slug: "simple-book", name: "Simple book", type: "simple", price: 6000, regularPrice: 6000, inStock: true, isActive: true, categories: ["science"], images: [{ src: "/uploads/2024/01/book.jpg", alt: "" }], variations: [], attributes: [], descriptionHtml: "<p>Read me</p>" },
    {
      wpId: 602, slug: "test-2026", name: "Test 2026", type: "variable", price: 10000, regularPrice: 10000, inStock: true, isActive: true, categories: ["education"], images: [],
      attributes: [{ name: "pa_class", options: [{ name: "4 to 5", slug: "4-5", isDefault: true }, { name: "6 to 8", slug: "6-8" }] }],
      variations: [{ wpId: 6021, attributes: { pa_class: "4-5" }, price: 10000, inStock: true }, { wpId: 6022, attributes: { pa_class: "6-8" }, price: 20000, inStock: true }],
    },
    { wpId: 603, slug: "hidden", name: "Hidden", type: "simple", price: 100, regularPrice: 100, inStock: true, isActive: false, categories: [], images: [], variations: [], attributes: [] },
  ]);
  await SiteReview.create({ productWpId: 601, productName: "Simple book", rating: 4, text: "Good", authorName: "Asha", authorEmail: "asha@example.com", status: "approved" });
  await SiteAnnouncement.create({ title: "Exam on Sunday", image: "/uploads/2026/11/poster.jpg", linkLabel: "Register", linkHref: "/product/test-2026/" });
  await createCustomer({ wpId: 51, email: "app@example.com", login: "appuser", displayName: "App User", passwordHash: bcrypt.hashSync("App-pass-123", 4) });
});
afterAll(async () => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
  await testSetup.teardown();
});

describe("catalogue and home (public)", () => {
  it("lists active products with absolute picture addresses and the lowest price", async () => {
    const res = await app("get", `/api/shop/products?perPage=10`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.map((p) => p.slug).sort()).toEqual(["simple-book", "test-2026"]);
    const book = res.body.data.items.find((p) => p.slug === "simple-book");
    expect(book).toMatchObject({ price: 6000, inStock: true, hasOptions: false, image: "https://shop.example/uploads/2024/01/book.jpg", url: "https://shop.example/product/simple-book/" });
    expect(res.body.data.items.find((p) => p.slug === "test-2026")).toMatchObject({ hasOptions: true, price: 10000 });
    expect(book).toMatchObject({ onSale: false, discountPercent: 0 });
  });

  it("marks a product on sale with its regular price and whole-percent discount", async () => {
    await SiteProduct.create({ wpId: 604, slug: "offer-book", name: "Offer book", type: "simple", price: 29000, regularPrice: 30000, inStock: true, isActive: true, categories: [], images: [], variations: [], attributes: [] });
    try {
      expect((await app("get", "/api/shop/products/offer-book")).body.data).toMatchObject({ price: 29000, regularPrice: 30000, onSale: true, discountPercent: 3 });
    } finally {
      await SiteProduct.deleteOne({ slug: "offer-book" });
    }
  });

  it("filters, caps the page size and refuses an unknown sort", async () => {
    expect((await app("get", `/api/shop/products?category=education`)).body.data.items.map((p) => p.slug)).toEqual(["test-2026"]);
    expect((await app("get", `/api/shop/products?q=simple`)).body.data.items.map((p) => p.slug)).toEqual(["simple-book"]);
    expect((await app("get", `/api/shop/products?q=.*`)).body.data.items).toEqual([]);
    expect((await app("get", `/api/shop/products?perPage=500`)).body.data.perPage).toBe(12);
    expect((await app("get", `/api/shop/products?sort=random`)).status).toBe(400);
  });

  it("gives one product with options and approved reviews, and 404 for hidden or unknown ones", async () => {
    const res = await app("get", `/api/shop/products/test-2026`);
    expect(res.status).toBe(200);
    expect(res.body.data.variations).toEqual([{ id: 6021, attributes: { pa_class: "4-5" }, price: 10000, regularPrice: 10000, inStock: true }, { id: 6022, attributes: { pa_class: "6-8" }, price: 20000, regularPrice: 20000, inStock: true }]);
    expect(res.body.data.attributes[0].options[0]).toEqual({ name: "4 to 5", slug: "4-5", isDefault: true });
    const book = await app("get", `/api/shop/products/simple-book`);
    expect(book.body.data).toMatchObject({ rating: 4, descriptionHtml: "<p>Read me</p>" });
    expect(book.body.data.reviews[0]).toMatchObject({ authorName: "Asha", rating: 4 });
    expect(book.body.data.reviews[0]).not.toHaveProperty("authorEmail");
    expect((await app("get", `/api/shop/products/hidden`)).status).toBe(404);
    expect((await app("get", `/api/shop/products/nope`)).status).toBe(404);
  });

  it("gives the home banner, notice and current announcement", async () => {
    const res = await app("get", `/api/shop/home`);
    expect(res.status).toBe(200);
    expect(res.body.data.heroSlides.length).toBeGreaterThan(0);
    expect(res.body.data.announcement).toMatchObject({ title: "Exam on Sunday", image: "https://shop.example/uploads/2026/11/poster.jpg", linkHref: "https://shop.example/product/test-2026/" });
    expect((await app("get", `/api/shop/categories`)).status).toBe(200);
    expect((await request.get("/api/shop/products?perPage=10")).status).toBe(200); // the website (no app header) uses the same endpoint
  });
});

describe("app token: every app call carries a token", () => {
  const bare = (url) => request.get(url).set("x-tnsf-client", "mobile");
  it("refuses an app call with no token, a wrong token or a forged sign-in token", async () => {
    const none = await bare("/api/shop/products");
    expect(none.status).toBe(401);
    expect(none.body.errorMessage).toMatch(/app token/);
    expect((await app("get", "/api/shop/products", "not-the-app-token")).status).toBe(401);
    expect((await app("get", "/api/shop/products", "eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IngifQ.forged")).status).toBe(401);
    expect((await request.get("/api/shop/products").set("Authorization", "Bearer not-the-app-token")).status).toBe(401); // a bearer token alone marks an app call
  });

  it("lets the app token reach public endpoints, but signs nobody in", async () => {
    expect((await app("get", "/api/shop/products")).status).toBe(200);
    expect((await app("get", "/api/shop/account/cart")).body.data.signedIn).toBe(false);
    expect((await app("post", "/api/shop/account/cart").send({ slug: "simple-book" })).status).toBe(401);
    expect((await app("get", `${V1}/me`)).status).toBe(401);
    expect((await app("get", "/api/cms/pages")).status).toBe(401);
  });

  it("refuses every app call when no app token is configured", async () => {
    const saved = process.env.MOBILE_APP_TOKEN;
    delete process.env.MOBILE_APP_TOKEN;
    try {
      expect((await request.get("/api/shop/products").set("x-tnsf-client", "mobile").set("Authorization", `Bearer ${saved}`)).status).toBe(401);
    } finally {
      process.env.MOBILE_APP_TOKEN = saved;
    }
  });

  it("leaves the website alone, and the app token does not open the API reference", async () => {
    expect((await request.get("/api/shop/products")).status).toBe(200); // cookie-based website call: no token needed
    expect((await app("get", "/api/openapi.json")).status).toBe(401); // the API reference is for signed-in admins only
  });
});

describe("customer sign-in with a bearer token", () => {
  it("logs in, answers a token and sets no cookie", async () => {
    expect((await app("post", "/api/shop/account/login").send({ username: "appuser", password: "wrong" })).status).toBe(401);
    const res = await app("post", "/api/shop/account/login").send({ username: "appuser", password: "App-pass-123" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ tokenType: "Bearer", customer: { email: "app@example.com" } });
    expect(res.body.data.token.split(".")).toHaveLength(3);
    expect((res.headers.getSetCookie ? res.headers.getSetCookie() : []).some((c) => c.startsWith(`${CUSTOMER_COOKIE}=`))).toBe(false);
    customerToken = res.body.data.token;
  });

  it("uses the token on the app and shop endpoints", async () => {
    const me = await app("get", `${V1}/me`, customerToken);
    expect(me.body.data).toMatchObject({ type: "customer", customer: { email: "app@example.com" } });
    expect((await app("get", "/api/shop/account/orders", customerToken)).status).toBe(200);
    const saved = await app("post", "/api/shop/account/addresses", customerToken).send({ firstName: "App", address1: "1 Road", city: "Chennai", state: "Tamil Nadu", postcode: "600001" });
    expect(saved.status).toBe(201);
    expect(saved.body.data.shipping).toEqual([expect.objectContaining({ city: "Chennai", isDefault: true })]);
    expect(saved.body.data.billing).toEqual(expect.any(Object));
    const review = await app("post", "/api/shop/reviews", customerToken).set("x-forwarded-for", "10.9.0.1").send({ product: "simple-book", rating: 5, comment: "From the app" });
    expect(review.status).toBe(201);
    expect(await SiteReview.findOne({ text: "From the app" }).lean()).toMatchObject({ authorEmail: "app@example.com", status: "pending" });
  });

  it("registers from the app and is signed in", async () => {
    const res = await app("post", "/api/shop/account/register").set("x-forwarded-for", "10.9.0.2").send({ email: "newapp@example.com", username: "newapp", password: "New-pass-123" });
    expect(res.status).toBe(201);
    expect((await app("get", `${V1}/me`, res.body.data.token)).body.data.customer.email).toBe("newapp@example.com");
  });

  it("gets a new token after a password change; the old one stops working", async () => {
    await new Promise((r) => setTimeout(r, 1100)); // session times are in whole seconds
    const res = await app("put", "/api/shop/account/me", customerToken).send({ firstName: "App", lastName: "User", displayName: "App User", email: "app@example.com", currentPassword: "App-pass-123", newPassword: "App-pass-456" });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect((await app("get", `${V1}/me`, customerToken)).status).toBe(401);
    expect((await app("get", `${V1}/me`, res.body.data.token)).status).toBe(200);
  });

  it("treats a missing or forged token as signed out", async () => {
    expect((await app("get", `${V1}/me`)).status).toBe(401);
    expect((await app("get", `${V1}/me`, "abc.def.ghi")).status).toBe(401);
    expect((await app("get", "/api/shop/account/orders", "abc.def.ghi")).status).toBe(401);
  });
});

describe("staff sign-in with a bearer token", () => {
  it("logs in and reaches the editor endpoints by token", async () => {
    const res = await app("post", `${V1}/auth/staff/login`).send({ email: "superAdmin@gmail.com", password: "Apsi@123" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ tokenType: "Bearer", canEditSite: true, user: { role: "SUPER_ADMIN" } });
    staffToken = res.body.data.token;
    expect((await app("get", `${V1}/me`, staffToken)).body.data).toMatchObject({ type: "staff", canEditSite: true });
    const pending = await app("get", "/api/cms/reviews?status=pending", staffToken);
    expect(pending.status).toBe(200);
    expect(pending.body.data.items.some((r) => r.text === "From the app")).toBe(true);
  });

  it("keeps staff without editor rights out of the editor endpoints", async () => {
    const res = await app("post", `${V1}/auth/staff/login`).send({ email: "stateAdminFour@gmail.com", password: "Apsi@123" });
    expect(res.status).toBe(200);
    expect(res.body.data.canEditSite).toBe(false);
    expect((await app("get", "/api/cms/reviews", res.body.data.token)).status).toBe(403);
  });

  it("never accepts a customer token as staff, or a staff token as a customer", async () => {
    expect((await app("get", "/api/cms/reviews", customerToken)).status).toBe(401);
    expect((await app("get", "/api/shop/account/orders", staffToken)).status).toBe(401);
  });

  it("refuses wrong staff credentials", async () => {
    expect((await app("post", `${V1}/auth/staff/login`).send({ email: "superAdmin@gmail.com", password: "nope" })).status).toBe(401);
  });
});
