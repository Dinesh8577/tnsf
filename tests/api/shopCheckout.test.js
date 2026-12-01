// Website shop checkout: server-side pricing, validation, and signature-checked payment confirmation.
const crypto = require("node:crypto");

// Razorpay is replaced by a fake: tests must never call the real gateway.
jest.mock("razorpay", () => ({
  __esModule: true,
  default: class {
    // global.rzFailure: make the gateway refuse, as the real SDK does (a plain object, no message).
    orders = { create: async (o) => { if (global.rzFailure) throw global.rzFailure; return { id: "order_test_1", ...o }; } };
  },
}));
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteProduct = require("../../src/app/api/models/SiteProduct").default;
const SiteOrder = require("../../src/app/api/models/SiteOrder").default;

const billing = { firstName: "Asha", lastName: "K", address1: "12 Main Road", city: "Chennai", state: "Tamil Nadu", postcode: "600086", phone: "9876543210", email: "asha@example.com" };
const checkout = (body) => request.post("/api/shop/checkout").send(body);

beforeAll(async () => {
  await testSetup.setup();
  await SiteProduct.create([
    { wpId: 1, slug: "simple-book", name: "Simple book", type: "simple", price: 6000, regularPrice: 6000, inStock: true, isActive: true, categories: [], images: [], variations: [], attributes: [] },
    { wpId: 2, slug: "sold-out", name: "Sold out", type: "simple", price: 5000, regularPrice: 5000, inStock: false, isActive: true, categories: [], images: [], variations: [], attributes: [] },
    {
      wpId: 3, slug: "test-2026", name: "Test 2026", type: "variable", price: 10000, regularPrice: 10000, inStock: true, isActive: true, categories: [], images: [],
      attributes: [{ name: "pa_class", options: [{ name: "4 to 5", slug: "4-5" }] }],
      variations: [{ wpId: 31, attributes: { pa_class: "4-5" }, price: 10000, inStock: true }],
    },
  ]);
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("POST /api/shop/checkout", () => {
  it("rejects an empty cart", async () => {
    expect((await checkout({ items: [], billing })).status).toBe(400);
  });

  it("rejects missing or invalid buyer details", async () => {
    const items = [{ slug: "simple-book", qty: 1 }];
    expect((await checkout({ items, billing: { ...billing, email: "nope" } })).status).toBe(400);
    expect((await checkout({ items, billing: { ...billing, firstName: "" } })).status).toBe(400);
    expect((await checkout({ items, billing: { ...billing, postcode: "!" } })).status).toBe(400);
  });

  it("refuses unknown products and out-of-stock products", async () => {
    expect((await checkout({ items: [{ slug: "missing", qty: 1 }], billing })).status).toBe(409);
    expect((await checkout({ items: [{ slug: "sold-out", qty: 1 }], billing })).status).toBe(409);
  });

  it("needs the options of a variable product", async () => {
    expect((await checkout({ items: [{ slug: "test-2026", qty: 1 }], billing })).status).toBe(409);
  });

  it("reports a missing payment gateway without saving an order", async () => {
    const keys = [process.env.RAZORPAY_KEY_ID, process.env.RAZORPAY_KEY_SECRET];
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    const res = await checkout({ items: [{ slug: "simple-book", qty: 1 }], billing });
    [process.env.RAZORPAY_KEY_ID, process.env.RAZORPAY_KEY_SECRET] = keys;
    expect(res.status).toBe(503);
    expect(await SiteOrder.countDocuments()).toBe(0);
  });

  it("answers a clear 502 (not a vague error) and saves no order when Razorpay refuses", async () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_key";
    process.env.RAZORPAY_KEY_SECRET = "test_secret_value";
    global.rzFailure = { statusCode: 401, error: { code: "BAD_REQUEST_ERROR", description: "Authentication failed" } };
    try {
      const res = await checkout({ items: [{ slug: "simple-book", qty: 1 }], billing });
      expect(res.status).toBe(502);
      expect(res.body.errorMessage).toMatch(/payment is not set up correctly/);
      global.rzFailure = { statusCode: 400, error: { code: "BAD_REQUEST_ERROR", description: "Something else" } };
      const again = await checkout({ items: [{ slug: "simple-book", qty: 1 }], billing });
      expect(again.status).toBe(502);
      expect(again.body.errorMessage).toMatch(/couldn't start the payment/);
      expect(await SiteOrder.countDocuments()).toBe(0);
    } finally {
      delete global.rzFailure;
    }
  });

  it("prices the order on the server, ignoring any price the browser sends", async () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_key";
    process.env.RAZORPAY_KEY_SECRET = "test_secret_value";
    const res = await checkout({ items: [{ slug: "simple-book", qty: 2, price: 1 }, { slug: "test-2026", qty: 1, variationId: 31 }], billing, note: "Leave at the gate" });
    expect(res.status).toBe(201);
    const { orderNumber, amount, razorpayOrderId } = res.body.data;
    expect(amount).toBe(2 * 6000 + 10000);
    expect(razorpayOrderId).toBe("order_test_1");
    const order = await SiteOrder.findOne({ number: orderNumber }).lean();
    expect(order.status).toBe("pending");
    expect(order.total).toBe(22000);
    expect(order.items[1].options).toEqual({ "class": "4 to 5" });
    expect(Number(orderNumber)).toBeGreaterThan(10000000);
  });
});

describe("where the order ships", () => {
  const bcrypt = require("bcryptjs");
  const { createCustomer } = require("./helpers/customers");
  const UserAddress = require("../../src/app/api/models/UserAddress").default;
  const { CUSTOMER_COOKIE } = require("../../src/lib/authConfig");
  const item = [{ slug: "simple-book", qty: 1 }];
  const home = { firstName: "Asha", address1: "5 Temple Street", city: "Madurai", state: "Tamil Nadu", postcode: "625001" };
  let me, cookie, otherAddressId;

  beforeAll(async () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_key";
    process.env.RAZORPAY_KEY_SECRET = "test_secret_value";
    me = await createCustomer({ wpId: 61, email: "ship@example.com", login: "shipper", passwordHash: bcrypt.hashSync("Ship-pass-123", 4) });
    const other = await createCustomer({ wpId: 62, email: "else@example.com", login: "else" });
    otherAddressId = String((await UserAddress.create({ ...home, userId: other._id, isDefault: true }))._id);
    const login = await request.post("/api/shop/account/login").send({ username: "shipper", password: "Ship-pass-123" });
    cookie = login.headers.getSetCookie().find((c) => c.startsWith(`${CUSTOMER_COOKIE}=`)).split(";")[0];
  });
  const signedIn = (body) => request.post("/api/shop/checkout").set("Cookie", cookie).send(body);
  const orderOf = async (res) => SiteOrder.findOne({ number: res.body.data.orderNumber }).lean();

  it("ships a guest order to the billing address, with no saved address", async () => {
    const order = await orderOf(await checkout({ items: item, billing }));
    expect(order.shipping).toMatchObject({ address1: "12 Main Road", city: "Chennai" });
    expect(order.shipping.phone).toBeUndefined();
    expect(order.shippingAddressId).toBeUndefined();
    expect(order.userId).toBeUndefined();
  });

  it("refuses a saved address for a guest or from another customer", async () => {
    expect((await checkout({ items: item, billing, shippingAddressId: otherAddressId })).status).toBe(401);
    expect((await signedIn({ items: item, billing, shippingAddressId: otherAddressId })).status).toBe(404);
  });

  it("saves a typed address once and links every order that ships there", async () => {
    const first = await orderOf(await signedIn({ items: item, billing, shipping: home }));
    const again = await orderOf(await signedIn({ items: item, billing, shipping: { ...home, city: "  madurai " } }));
    expect(String(first.userId)).toBe(String(me._id));
    expect(first.shipping).toMatchObject({ address1: "5 Temple Street", city: "Madurai" });
    expect(String(again.shippingAddressId)).toBe(String(first.shippingAddressId));
    const saved = await UserAddress.find({ userId: me._id }).lean();
    expect(saved).toHaveLength(1);
    expect(saved[0].isDefault).toBe(true);
  });

  it("ships to a chosen saved address and keeps the order's own copy when the address changes", async () => {
    const saved = await UserAddress.findOne({ userId: me._id });
    const order = await orderOf(await signedIn({ items: item, billing, shippingAddressId: String(saved._id) }));
    expect(String(order.shippingAddressId)).toBe(String(saved._id));
    await UserAddress.updateOne({ _id: saved._id }, { $set: { city: "Trichy" } });
    expect((await SiteOrder.findById(order._id).lean()).shipping.city).toBe("Madurai");
  });

  it("saves the billing address as a shipping address when a signed-in customer ships there", async () => {
    const order = await orderOf(await signedIn({ items: item, billing }));
    const linked = await UserAddress.findById(order.shippingAddressId).lean();
    expect(linked).toMatchObject({ address1: "12 Main Road", city: "Chennai", isDefault: false });
  });

  it("validates a typed shipping address", async () => {
    expect((await signedIn({ items: item, billing, shipping: { ...home, postcode: "x" } })).status).toBe(400);
  });
});

describe("POST /api/shop/checkout/verify", () => {
  const secret = "test_secret_value";
  beforeAll(async () => {
    process.env.RAZORPAY_KEY_SECRET = secret;
    await SiteOrder.create({ wpId: 20000009, number: "20000009", status: "pending", total: 12000, items: [], payment: { razorpayOrderId: "order_abc" } });
  });
  const sign = (o, p) => crypto.createHmac("sha256", secret).update(`${o}|${p}`).digest("hex");

  it("rejects a payment whose signature does not match", async () => {
    const res = await request.post("/api/shop/checkout/verify").send({ razorpay_order_id: "order_abc", razorpay_payment_id: "pay_1", razorpay_signature: "bad" });
    expect(res.status).toBe(400);
    expect((await SiteOrder.findOne({ number: "20000009" })).status).toBe("pending");
  });

  it("marks the order as paid when the signature is valid", async () => {
    const res = await request.post("/api/shop/checkout/verify").send({ razorpay_order_id: "order_abc", razorpay_payment_id: "pay_1", razorpay_signature: sign("order_abc", "pay_1") });
    expect(res.status).toBe(200);
    const order = await SiteOrder.findOne({ number: "20000009" });
    expect(order.status).toBe("processing");
    expect(order.payment.razorpayPaymentId).toBe("pay_1");
  });

  it("answers 404 for an unknown order", async () => {
    const res = await request.post("/api/shop/checkout/verify").send({ razorpay_order_id: "order_zzz", razorpay_payment_id: "pay_2", razorpay_signature: sign("order_zzz", "pay_2") });
    expect(res.status).toBe(404);
  });
});

describe("order e-mails", () => {
  const logger = require("../../src/app/api/utils/logger").default;
  const { ShopOrderService } = require("../../src/app/api/services/shopOrderService");
  beforeAll(async () => {
    process.env.ORDER_NOTIFY_EMAIL = "shop@example.com";
    await SiteOrder.create({
      wpId: 20000010, number: "20000010", status: "pending", total: 20000, customerEmail: "asha@example.com", billing,
      items: [{ name: "Test 2026", quantity: 2, subtotal: 20000, total: 20000, options: { Class: "4 to 5" } }],
      payment: { method: "razorpay", methodTitle: "Razorpay", razorpayOrderId: "order_mail" },
    });
  });
  afterAll(() => {
    delete process.env.ORDER_NOTIFY_EMAIL;
  });

  it("sends the customer and shop e-mails exactly once when the callback and the webhook arrive together", async () => {
    // Without mail credentials (as in tests) each send is logged as skipped, which shows what would have gone out.
    const info = jest.spyOn(logger, "info");
    const results = await Promise.all([ShopOrderService.markPaid("order_mail", "pay_9"), ShopOrderService.markPaid("order_mail", "pay_9")]);
    const sent = info.mock.calls.map(([m]) => String(m)).filter((m) => m.startsWith("Mail skipped"));
    info.mockRestore();
    expect(results.map((r) => r.status)).toEqual(["processing", "processing"]);
    expect(sent).toHaveLength(2);
    expect(sent.some((m) => m.includes("Your TNSF order has been received!") && m.includes("asha@example.com"))).toBe(true);
    expect(sent.some((m) => m.includes("[TNSF]: New order #20000010") && m.includes("shop@example.com"))).toBe(true);
  });

  it("does not send again for an order that is already paid", async () => {
    const info = jest.spyOn(logger, "info");
    await ShopOrderService.markPaid("order_mail", "pay_9");
    const sent = info.mock.calls.filter(([m]) => String(m).startsWith("Mail skipped"));
    info.mockRestore();
    expect(sent).toHaveLength(0);
  });
});
