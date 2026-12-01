// Website editor: product categories and products (access, validation, ids for new products, category bookkeeping).
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteCategory = require("../../src/app/api/models/SiteCategory").default;
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;

const login = (email) => request.post("/api/v1/account/login").send({ email, password: "Apsi@123" });
let admin;
let staff;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);
const CATS = "/api/cms/categories";
const PRODUCTS = "/api/cms/products";

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = (await login("superAdmin@gmail.com")).body.resultObject.token;
  staff = (await login("stateAdminFour@gmail.com")).body.resultObject.token;
});
afterAll(async () => {
  await testSetup.teardown();
});
beforeEach(async () => {
  await SiteCategory.deleteMany({});
  await SiteProduct.deleteMany({});
});

const newCategory = async (body) => (await as(admin, "post", CATS).send(body)).body.data;

describe("access", () => {
  it("refuses signed-out callers", async () => {
    for (const url of [CATS, PRODUCTS]) {
      expect((await request.get(url)).status).toBe(401);
      expect((await request.post(url).send({ name: "x" })).status).toBe(401);
    }
  });
  it("refuses staff who may not edit the website", async () => {
    for (const url of [CATS, PRODUCTS]) {
      expect((await as(staff, "get", url)).status).toBe(403);
      expect((await as(staff, "post", url).send({ name: "x", categories: ["x"] })).status).toBe(403);
    }
    expect(await SiteCategory.countDocuments()).toBe(0);
  });
});

describe("categories", () => {
  it("creates, renames, re-addresses and deletes a category", async () => {
    const created = await as(admin, "post", CATS).send({ name: "  Astronomy Books " });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ name: "Astronomy Books", slug: "astronomy-books", parentSlug: null, count: 0 });
    const child = await newCategory({ name: "Telescopes", parentSlug: "astronomy-books" });
    expect(child.parentSlug).toBe("astronomy-books");

    const moved = await as(admin, "put", `${CATS}/${created.body.data.id}`).send({ name: "Astronomy", slug: "astronomy" });
    expect(moved.status).toBe(200);
    expect(moved.body.data.slug).toBe("astronomy");
    expect((await SiteCategory.findById(child.id).lean()).parentSlug).toBe("astronomy");

    expect((await as(admin, "delete", `${CATS}/${created.body.data.id}`)).status).toBe(409); // still has a sub-category
    expect((await as(admin, "delete", `${CATS}/${child.id}`)).status).toBe(200);
    expect((await as(admin, "delete", `${CATS}/${created.body.data.id}`)).status).toBe(200);
    expect((await as(admin, "delete", `${CATS}/${created.body.data.id}`)).status).toBe(404);
    expect((await as(admin, "put", `${CATS}/not-an-id`).send({ name: "x" })).status).toBe(404);
  });

  it("validates names, addresses and parents", async () => {
    const post = (body) => as(admin, "post", CATS).send(body);
    expect((await post({ name: "  " })).status).toBe(400);
    expect((await post({ name: "Science", parentSlug: "missing" })).status).toBe(400);
    expect((await post({ name: "Science", image: "javascript:alert(1)" })).status).toBe(400);
    expect((await post({ name: "Science" })).status).toBe(201);
    expect((await post({ name: "Science" })).status).toBe(409);
    const parent = await newCategory({ name: "Top" });
    await newCategory({ name: "Middle", parentSlug: "top" });
    expect((await as(admin, "put", `${CATS}/${parent.id}`).send({ name: "Top", parentSlug: "middle" })).status).toBe(400); // loop
  });
});

describe("products", () => {
  it("creates a product in a category with a new id, and keeps category counts and addresses in step", async () => {
    const cat = await newCategory({ name: "Kids Story" });
    await SiteProduct.create({ wpId: 5000, slug: "old-book", name: "Old book", price: 1000, regularPrice: 1000, categories: [] });

    const created = await as(admin, "post", PRODUCTS).send({ name: "Moon Tales", price: 150, regularPrice: 200, categories: ["kids-story"], images: ["/uploads/2026/11/moon.jpg"], descriptionHtml: "<p>Hi</p><script>alert(1)</script>" });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ name: "Moon Tales", slug: "moon-tales", price: 150, regularPrice: 200, categories: ["kids-story"], images: ["/uploads/2026/11/moon.jpg"], type: "simple" });
    expect(created.body.data.descriptionHtml).not.toContain("script");
    const stored = await SiteProduct.findById(created.body.data.id).lean();
    expect(stored.price).toBe(15000); // paise
    expect(stored.wpId).toBeGreaterThan(10_000_000);
    expect((await SiteCategory.findById(cat.id).lean()).count).toBe(1);

    // The public catalogue sees it at once.
    const shop = await request.get("/api/shop/products?category=kids-story");
    expect(shop.body.data.items.map((p) => p.slug)).toEqual(["moon-tales"]);

    await as(admin, "put", `${CATS}/${cat.id}`).send({ name: "Stories", slug: "stories" });
    expect((await SiteProduct.findById(created.body.data.id).lean()).categories).toEqual(["stories"]);
    expect((await as(admin, "delete", `${CATS}/${cat.id}`)).status).toBe(409); // has a product

    const hidden = await as(admin, "put", `${PRODUCTS}/${created.body.data.id}`).send({ name: "Moon Tales", price: 150, categories: ["stories"], isActive: false });
    expect(hidden.body.data.isActive).toBe(false);
    expect((await SiteCategory.findById(cat.id).lean()).count).toBe(0);

    const list = await as(admin, "get", `${PRODUCTS}?status=hidden&q=moon`);
    expect(list.body.data.items.map((p) => p.slug)).toEqual(["moon-tales"]);
    expect((await as(admin, "get", `${PRODUCTS}?category=__none`)).body.data.items.map((p) => p.slug)).toEqual(["old-book"]);

    expect((await as(admin, "delete", `${PRODUCTS}/${created.body.data.id}`)).status).toBe(200);
    expect((await as(admin, "get", `${PRODUCTS}/${created.body.data.id}`)).status).toBe(404);
  });

  it("validates the input", async () => {
    await newCategory({ name: "Science" });
    const post = (body) => as(admin, "post", PRODUCTS).send({ name: "Book", price: 100, categories: ["science"], ...body });
    expect((await post({ name: "" })).status).toBe(400);
    expect((await post({ categories: [] })).status).toBe(400);
    expect((await post({ categories: ["missing"] })).status).toBe(400);
    expect((await post({ price: -1 })).status).toBe(400);
    expect((await post({ price: 200, regularPrice: 100 })).status).toBe(400);
    expect((await post({ images: ["//evil.example/x.png"] })).status).toBe(400);
    expect((await post({})).status).toBe(201);
    expect((await post({})).status).toBe(409); // same address
  });

  it("escapes search text", async () => {
    expect((await as(admin, "get", `${PRODUCTS}?q=${encodeURIComponent("(.*")}`)).status).toBe(200);
  });

  it("leaves the per-option prices of a product with options alone", async () => {
    await newCategory({ name: "Thulir" });
    const p = await SiteProduct.create({ wpId: 7000, slug: "thulir-sub", name: "Thulir", type: "variable", price: 30000, regularPrice: 30000, categories: ["thulir"], variations: [{ wpId: 7001, attributes: { plan: "1 year" }, price: 30000, inStock: true }] });
    const saved = await as(admin, "put", `${PRODUCTS}/${p._id}`).send({ name: "Thulir magazine", price: 1, categories: ["thulir"] });
    expect(saved.status).toBe(200);
    const stored = await SiteProduct.findById(p._id).lean();
    expect(stored).toMatchObject({ name: "Thulir magazine", price: 30000, wpId: 7000 });
    expect(stored.variations).toHaveLength(1);
  });
});
