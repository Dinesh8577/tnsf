// Product reviews: sending one from the product page, holding it for approval, and the editor's approve / hide / delete.
const bcrypt = require("bcryptjs");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;
const SiteReview = require("../../src/app/api/models/SiteReview").default;
const { createCustomer } = require("./helpers/customers");
const { ReviewService } = require("../../src/app/api/services/reviewService");
const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");

const login = (email) => request.post("/api/v1/account/login").send({ email, password: "Apsi@123" });
let admin;
let staff;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);
const send = (body, ip = "10.0.0.1") => request.post("/api/shop/reviews").set("x-forwarded-for", ip).send(body);
const GOOD = { product: "simple-book", rating: 4, comment: "Clear and useful.", author: "Asha", email: "Asha@Example.com" };

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = (await login("superAdmin@gmail.com")).body.resultObject.token;
  staff = (await login("stateAdminFour@gmail.com")).body.resultObject.token;
  await SiteProduct.create([
    { wpId: 501, slug: "simple-book", name: "Simple book", type: "simple", price: 6000, regularPrice: 6000, inStock: true, isActive: true, categories: [], images: [], variations: [], attributes: [] },
    { wpId: 502, slug: "hidden-book", name: "Hidden book", type: "simple", price: 6000, regularPrice: 6000, inStock: true, isActive: false, categories: [], images: [], variations: [], attributes: [] },
  ]);
  await createCustomer({ wpId: 41, email: "reader@example.com", login: "reader", displayName: "Reader One", passwordHash: bcrypt.hashSync("Reader-pass-1", 4) });
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("POST /api/shop/reviews", () => {
  it("checks the rating, text, name, e-mail and product", async () => {
    expect((await send({ ...GOOD, rating: 0 }, "10.0.1.1")).body.errorMessage).toBe("Please select a rating.");
    expect((await send({ ...GOOD, rating: 6 }, "10.0.1.2")).status).toBe(400);
    expect((await send({ ...GOOD, comment: "  " }, "10.0.1.3")).body.errorMessage).toBe("Please type your review.");
    expect((await send({ ...GOOD, author: "" }, "10.0.1.4")).body.errorMessage).toBe("Please enter your name.");
    expect((await send({ ...GOOD, email: "nope" }, "10.0.1.5")).body.errorMessage).toBe("Please enter a valid email address.");
    expect((await send({ ...GOOD, product: "hidden-book" }, "10.0.1.6")).status).toBe(404);
    expect(await SiteReview.countDocuments()).toBe(0);
  });

  it("holds a visitor's review for approval and does not show it yet", async () => {
    const res = await send(GOOD, "10.0.2.1");
    expect(res.status).toBe(201);
    expect(res.body.message).toBe("Your review is awaiting approval");
    const saved = await SiteReview.findOne({ productWpId: 501 }).lean();
    expect(saved).toMatchObject({ status: "pending", rating: 4, authorName: "Asha", authorEmail: "asha@example.com", productName: "Simple book" });
    expect(await ReviewService.forProduct(501)).toEqual([]);
  });

  it("refuses the same review twice", async () => {
    expect((await send(GOOD, "10.0.2.2")).status).toBe(409);
  });

  it("saves the review even when the browser autofilled extra fields", async () => {
    expect((await send({ ...GOOD, comment: "Autofilled browser", website: "https://my-blog.example", tnsf_hp_7c2e: "asha@example.com" }, "10.0.2.4")).status).toBe(201);
    expect(await SiteReview.exists({ text: "Autofilled browser" })).toBeTruthy();
  });

  it("uses a signed-in customer's own name and e-mail", async () => {
    const signIn = await request.post("/api/shop/account/login").send({ username: "reader", password: "Reader-pass-1" });
    const cookie = (signIn.headers.getSetCookie ? signIn.headers.getSetCookie() : []).find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`)).split(";")[0];
    const res = await request.post("/api/shop/reviews").set("Cookie", cookie).set("x-forwarded-for", "10.0.3.1").send({ product: "simple-book", rating: 5, comment: "Loved it.", author: "Someone else", email: "else@example.com" });
    expect(res.status).toBe(201);
    expect(await SiteReview.findOne({ text: "Loved it." }).lean()).toMatchObject({ authorName: "Reader One", authorEmail: "reader@example.com" });
  });

  it("slows down many reviews from one address", async () => {
    let status = 201;
    for (let i = 0; i < 8 && status !== 429; i++) status = (await send({ ...GOOD, comment: `Review number ${i}` }, "10.0.9.9")).status;
    expect(status).toBe(429);
  });
});

describe("editor: /api/cms/reviews", () => {
  it("is for website editors only", async () => {
    expect((await request.get("/api/cms/reviews")).status).toBe(401);
    expect((await as(staff, "get", "/api/cms/reviews")).status).toBe(403);
    const one = await SiteReview.findOne().lean();
    expect((await as(staff, "patch", `/api/cms/reviews/${one._id}`).send({ status: "approved" })).status).toBe(403);
  });

  it("lists, approves, hides and deletes reviews", async () => {
    const pending = await as(admin, "get", "/api/cms/reviews?status=pending");
    expect(pending.status).toBe(200);
    expect(pending.body.data.pending).toBeGreaterThanOrEqual(2);
    const asha = pending.body.data.items.find((r) => r.authorName === "Asha");
    expect(asha).toMatchObject({ authorEmail: "asha@example.com", productSlug: "simple-book", status: "pending" });

    expect((await as(admin, "patch", `/api/cms/reviews/${asha.id}`).send({ status: "published" })).status).toBe(400);
    expect((await as(admin, "patch", `/api/cms/reviews/${asha.id}`).send({ status: "approved" })).status).toBe(200);
    const shown = await ReviewService.forProduct(501);
    expect(shown.map((r) => r.authorName)).toEqual(["Asha"]);
    expect(shown[0]).not.toHaveProperty("authorEmail");

    expect((await as(admin, "patch", `/api/cms/reviews/${asha.id}`).send({ status: "pending" })).status).toBe(200);
    expect(await ReviewService.forProduct(501)).toEqual([]);

    expect((await as(admin, "delete", `/api/cms/reviews/${asha.id}`)).status).toBe(200);
    expect((await as(admin, "delete", `/api/cms/reviews/${asha.id}`)).status).toBe(404);
    expect((await as(admin, "patch", "/api/cms/reviews/not-an-id").send({ status: "approved" })).status).toBe(404);
  });
});
