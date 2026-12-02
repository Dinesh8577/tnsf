// Admin dashboard: the subscription, Thulir and membership charts, the records behind a bar (paged and as CSV), and
// activating or deactivating a member. Super admins only; the data is limited to their tenant.
const mongoose = require("mongoose");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const District = require("../../src/app/api/models/District").default;
const Subscription = require("../../src/app/api/models/Subscription").default;
const ThulirMember = require("../../src/app/api/models/ThulirMember").default;
const Membership = require("../../src/app/api/models/Membership").default;

const login = async (email) => (await request.post("/api/v1/account/login").send({ email, password: "Apsi@123" })).body.resultObject.token;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);
const DAY = 86_400_000;
const id = () => new mongoose.Types.ObjectId();

let admin;
let staff;
const D = { north: id(), south: id(), closed: id(), foreign: id() };
const P = { science: id(), maths: id() };
let pendingThulir;
let foreignThulir;
let paidMember;

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = await login("superAdmin@gmail.com");
  staff = await login("stateAdminFour@gmail.com");

  await District.create([
    { _id: D.north, tenantId: "T001", districtName: "North", isActive: true },
    { _id: D.south, tenantId: "T001", districtName: "South", isActive: true },
    { _id: D.closed, tenantId: "T001", districtName: "Closed", isActive: false },
    { _id: D.foreign, tenantId: "T999", districtName: "Elsewhere", isActive: true },
  ]);
  const db = mongoose.connection.db;
  await db.collection("product").insertMany([{ _id: P.science, title: "Science Magazine" }, { _id: P.maths, title: "Maths Magazine" }]);
  const soon = new Date(Date.now() + 3 * DAY);
  const sub = (districtId, subscriptionStatus, extra = {}) => ({ districtId, subscriptionStatus, status: "Active", isActive: true, productId: P.science, endDate: new Date(Date.now() + 400 * DAY), ...extra });
  const subs = await Subscription.create([
    sub(D.north, "OnHold"),
    sub(D.north, "Approved", { subUniqueId: "SUB-1", price: "250", totalPrice: 225, discountPercentage: 10, endDate: soon }),
    sub(D.north, "Approved", { productId: P.maths }),
    sub(D.south, "New", { productId: P.maths }),
    sub(D.foreign, "Approved"),
    sub(D.north, "Approved", { isActive: false }),
    sub(D.north, "Approved", { status: "Expired" }),
  ]);
  await db.collection("subscriber").insertOne({ subscriptionId: subs[1]._id, firstName: "=HYPERLINK(\"x\")", lastName: "Kumar", email: "reader@example.com" });

  const thulir = await ThulirMember.create([
    { tenantId: "T001", district: "North", email: "a@example.com", isActive: true, paymentStatus: "Completed", razorpayPaymentId: "pay_1", createdAt: new Date(Date.now() - 5 * DAY) },
    { tenantId: "T001", district: "North", email: "b@example.com", isActive: false, paymentStatus: "Pending", createdAt: new Date() },
    { tenantId: "T001", district: "South", email: "c@example.com", isActive: false, paymentStatus: "Pending", createdAt: new Date(Date.now() - 5 * DAY) },
    { tenantId: "T999", district: "North", email: "d@example.com", isActive: false, paymentStatus: "Pending" },
  ]);
  pendingThulir = thulir[1];
  foreignThulir = thulir[3];
  const members = await Membership.create([
    { tenantId: "T001", district: "South", name: "Meena", isActive: false, paymentStatus: "Completed", razorpayPaymentId: "pay_2", createdAt: new Date(Date.now() - 5 * DAY) },
    { tenantId: "T001", district: "North", name: "Ravi", isActive: true, paymentStatus: "Completed", paymentReferenceId: "REF-1234567890" },
  ]);
  paidMember = members[0];
});
afterAll(async () => {
  await testSetup.teardown();
});

const counts = (res) => Object.fromEntries(res.body.data.bars.map((b) => [b.key, b.count]));

describe("who may use the dashboard", () => {
  const urls = ["/api/dashboard/districts", "/api/dashboard/charts/thulir", "/api/dashboard/charts/thulir/records?bar=Active"];

  test("signed out: 401", async () => {
    for (const url of urls) expect((await request.get(url)).status).toBe(401);
    expect((await request.patch(`/api/dashboard/thulir-members/${pendingThulir._id}`).send({ isActive: false })).status).toBe(401);
  });

  test("staff who are not super admins: 403", async () => {
    for (const url of urls) expect((await as(staff, "get", url)).status).toBe(403);
    expect((await as(staff, "patch", `/api/dashboard/memberships/${paidMember._id}`).send({ isActive: true })).status).toBe(403);
    expect((await Membership.findById(paidMember._id).lean()).isActive).toBe(false);
  });
});

describe("GET /api/dashboard/districts", () => {
  test("lists only the tenant's active districts, by name", async () => {
    const res = await as(admin, "get", "/api/dashboard/districts");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([{ id: String(D.north), name: "North" }, { id: String(D.south), name: "South" }]);
  });
});

describe("GET /api/dashboard/charts/:chart", () => {
  test("an unknown chart is 404", async () => {
    expect((await as(admin, "get", "/api/dashboard/charts/nope")).status).toBe(404);
  });

  test("subscription status counts live, active subscriptions of the tenant's districts only", async () => {
    const res = await as(admin, "get", "/api/dashboard/charts/subscription-status");
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Subscription Status");
    expect(counts(res)).toEqual({ OnHold: 1, Approved: 2, New: 1 });
  });

  test("the district filter narrows the counts, and refuses a bad or foreign district", async () => {
    expect(counts(await as(admin, "get", `/api/dashboard/charts/subscription-status?district=${D.south}`))).toEqual({ OnHold: 0, Approved: 0, New: 1 });
    const bad = await as(admin, "get", "/api/dashboard/charts/subscription-status?district={\"$ne\":null}");
    expect(bad.status).toBe(400);
    expect(bad.body.errorMessage).toBe("Please choose a district from the list.");
    expect((await as(admin, "get", `/api/dashboard/charts/subscription-status?district=${D.foreign}`)).status).toBe(404);
    expect((await as(admin, "get", `/api/dashboard/charts/subscription-status?district=${D.closed}`)).status).toBe(404);
  });

  test("expiring subscriptions: six months, the first holding the one ending in three days", async () => {
    const bars = (await as(admin, "get", "/api/dashboard/charts/expiring")).body.data.bars;
    expect(bars).toHaveLength(6);
    expect(bars.reduce((n, b) => n + b.count, 0)).toBe(1);
    expect(bars.find((b) => b.count === 1).key).toMatch(/^\d{4}-\d{2}$/);
  });

  test("subscription analytics counts live subscriptions (any status) per product, most first, with the product's title", async () => {
    const bars = (await as(admin, "get", "/api/dashboard/charts/topics")).body.data.bars;
    expect(bars.map((b) => [b.label, b.count])).toEqual([["Science Magazine", 3], ["Maths Magazine", 2]]);
  });

  test("Thulir and membership: new, active and inactive, by district name", async () => {
    expect(counts(await as(admin, "get", "/api/dashboard/charts/thulir"))).toEqual({ New: 1, Active: 1, InActive: 2 });
    expect(counts(await as(admin, "get", `/api/dashboard/charts/thulir?district=${D.south}`))).toEqual({ New: 0, Active: 0, InActive: 1 });
    expect(counts(await as(admin, "get", "/api/dashboard/charts/membership"))).toEqual({ New: 1, Active: 1, InActive: 1 });
  });
});

describe("GET /api/dashboard/charts/:chart/records", () => {
  test("lists the subscriptions behind a bar with their names looked up", async () => {
    const res = await as(admin, "get", "/api/dashboard/charts/subscription-status/records?bar=Approved");
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ kind: "subscription", title: "Approved - Subscription Status", total: 2, page: 1, pageSize: 10 });
    const row = res.body.data.items.find((r) => r.subUniqueId === "SUB-1");
    expect(row).toMatchObject({ subscriberName: "=HYPERLINK(\"x\") Kumar", email: "reader@example.com", product: "Science Magazine", district: "North", price: 250, totalPrice: 225 });
  });

  test("pages the list and caps the page size", async () => {
    const res = await as(admin, "get", "/api/dashboard/charts/subscription-status/records?bar=Approved&page=2&pageSize=1000");
    expect(res.body.data).toMatchObject({ page: 2, pageSize: 10, total: 2, items: [] });
  });

  test("a bar that is not on the chart is 400", async () => {
    expect((await as(admin, "get", "/api/dashboard/charts/subscription-status/records?bar=Expired")).status).toBe(400);
    expect((await as(admin, "get", "/api/dashboard/charts/topics/records?bar=not-an-id")).status).toBe(400);
    expect((await as(admin, "get", "/api/dashboard/charts/thulir/records")).status).toBe(400);
  });

  test("Thulir members of the tenant only", async () => {
    const res = await as(admin, "get", "/api/dashboard/charts/thulir/records?bar=InActive");
    expect(res.body.data.kind).toBe("thulir");
    expect(res.body.data.items.map((r) => r.email).sort()).toEqual(["b@example.com", "c@example.com"]);
  });

  test("format=csv downloads every row, with formulas neutralised", async () => {
    const res = await as(admin, "get", `/api/dashboard/charts/topics/records?bar=${P.science}&format=csv`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(res.headers.get("content-disposition")).toContain("Science Magazine - Subscription Analytics.csv");
    expect(res.text).toContain("\"Subscription Id\",\"Subscriber Name\"");
    expect(res.text).toContain("\"'=HYPERLINK(\"\"x\"\") Kumar\"");
    expect(res.text.trim().split("\r\n")).toHaveLength(4);
  });
});

describe("PATCH /api/dashboard/thulir-members/:id and /memberships/:id", () => {
  const url = (m) => `/api/dashboard/thulir-members/${m._id}`;

  test("needs a yes/no status", async () => {
    const res = await as(admin, "patch", url(pendingThulir)).send({ isActive: "yes" });
    expect(res.status).toBe(400);
    expect(res.body.errorMessage).toBe("Please choose Active or Inactive.");
  });

  test("activating an unpaid member needs a valid payment reference", async () => {
    expect((await as(admin, "patch", url(pendingThulir)).send({ isActive: true })).body.errorMessage).toBe("Enter the payment reference ID to activate this member.");
    expect((await as(admin, "patch", url(pendingThulir)).send({ isActive: true, paymentReferenceId: "short" })).status).toBe(400);
    expect((await as(admin, "patch", url(pendingThulir)).send({ isActive: true, paymentReferenceId: "REF$<script>12345" })).status).toBe(400);
    expect((await ThulirMember.findById(pendingThulir._id).lean()).isActive).toBe(false);
  });

  test("activates with the reference and completes the payment", async () => {
    const res = await as(admin, "patch", url(pendingThulir)).send({ isActive: true, paymentReferenceId: "NEFT/2026-0001" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ isActive: true, paymentStatus: "Completed", paymentReferenceId: "NEFT/2026-0001" });
    const saved = await ThulirMember.findById(pendingThulir._id).lean();
    expect(saved).toMatchObject({ isActive: true, paymentStatus: "Completed" });
    expect(saved.updatedBy).toBeTruthy();
  });

  test("a paid member is activated without a reference, and deactivated", async () => {
    expect((await as(admin, "patch", `/api/dashboard/memberships/${paidMember._id}`).send({ isActive: true })).body.data.isActive).toBe(true);
    expect((await as(admin, "patch", `/api/dashboard/memberships/${paidMember._id}`).send({ isActive: false })).body.data.isActive).toBe(false);
  });

  test("another tenant's member or a bad id is 404", async () => {
    expect((await as(admin, "patch", url(foreignThulir)).send({ isActive: false })).status).toBe(404);
    expect((await as(admin, "patch", "/api/dashboard/thulir-members/not-an-id").send({ isActive: false })).status).toBe(404);
  });
});
