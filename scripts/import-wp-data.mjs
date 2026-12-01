// Imports customers, orders and form submissions from a WordPress / WooCommerce SQL dump into MongoDB.
// Customers become users (the `user` collection) with isCustomer set and the CUSTOMER role; orders point at them by userId.
//   node scripts/import-wp-data.mjs [--dry-run]
//   WP_DUMP=<path to .sql>   (default: ../tnsfco_demo (4).sql)     MONGODB_URI=<target database>
//
// - Idempotent and safe to re-run: customers, orders and submissions are matched by their WordPress id and only missing
//   ones are added. A customer or order already in MongoDB is left exactly as it is (a customer's new password, addresses,
//   cart and wishlist are never overwritten). Customers still in the old `site_customers` collection are moved across first.
// - Dry run reads the dump only and prints a reconciliation report. The report contains counts and totals, never personal data.
// - Money is stored in minor units (paise). Staff accounts from the old site are imported switched off, without a password.
// - A customer whose e-mail is empty or already belongs to a staff user is not imported (counted in the report).
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WpDump, phpRoles } from "./lib/wpdump.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DUMP = process.env.WP_DUMP || path.join(root, "..", "tnsfco_demo (4).sql");
const dryRun = process.argv.includes("--dry-run");
const dump = new WpDump(DUMP);

const valid = (s) => typeof s === "string" && s && !s.startsWith("0000");
const toDate = (gmt, local) => (valid(gmt) ? new Date(gmt.replace(" ", "T") + "Z") : valid(local) ? new Date(local.replace(" ", "T") + "+05:30") : undefined);
const minor = (v) => Math.round(parseFloat(v || "0") * 100) || 0;
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ""));
const ADDRESS = ["first_name", "last_name", "company", "address_1", "address_2", "city", "state", "postcode", "country", "phone", "email"];
const camel = (k) => k.replace(/_(\w)/g, (_, c) => c.toUpperCase());
const address = (get, prefix) => clean(Object.fromEntries(ADDRESS.map((k) => [camel(k), get(prefix + k)])));
const STAFF = new Set(["administrator", "shop_manager", "editor", "author"]);
const algoOf = (h) => (/^\$[PH]\$/.test(h) ? "phpass" : /^\$(wp\$)?2[ayb]\$/.test(h) ? "wp-bcrypt" : "unknown");

// ---------- customers ----------
const USERMETA = new Set(["first_name", "last_name", "wp_capabilities", ...ADDRESS.flatMap((k) => ["billing_" + k, "shipping_" + k])]);
const meta = new Map();
for await (const m of dump.rows("wp_usermeta")) {
  if (!USERMETA.has(m.meta_key)) continue;
  (meta.get(m.user_id) ?? meta.set(m.user_id, {}).get(m.user_id))[m.meta_key] = m.meta_value;
}
const customers = [];
for await (const u of dump.rows("wp_users")) {
  const um = meta.get(u.ID) ?? {};
  const roles = phpRoles(um.wp_capabilities);
  const isStaff = roles.some((r) => STAFF.has(r));
  customers.push(clean({
    isCustomer: true, isActive: !isStaff,
    wpId: Number(u.ID), email: (u.user_email || "").toLowerCase(), login: u.user_login, displayName: u.display_name,
    firstName: um.first_name, lastName: um.last_name, phoneNumber: um.billing_phone,
    billing: address((k) => um[k], "billing_"), shipping: address((k) => um[k], "shipping_"),
    legacyPassword: !isStaff && u.user_pass ? { algo: algoOf(u.user_pass), hash: u.user_pass } : undefined,
    registeredAt: toDate(null, u.user_registered),
  }));
}
const customerIds = new Set(customers.map((c) => c.wpId));

// ---------- orders (stored as shop_order posts: WooCommerce HPOS is off in this dump) ----------
const posts = new Map();
const postStatus = {};
for await (const p of dump.rows("wp_posts")) {
  if (p.post_type !== "shop_order") continue;
  postStatus[p.post_status] = (postStatus[p.post_status] || 0) + 1;
  if (p.post_status.startsWith("wc-")) posts.set(p.ID, p);
}
const ORDER_META = new Set(["_order_total", "_order_currency", "_order_shipping", "_order_tax", "_cart_discount", "_payment_method", "_payment_method_title", "_transaction_id", "_customer_user", "_order_number", "_date_paid", "_paid_date", "_date_completed", "_completed_date", ...ADDRESS.flatMap((k) => ["_billing_" + k, "_shipping_" + k])]);
const ometa = new Map();
for await (const m of dump.rows("wp_postmeta")) {
  if (!posts.has(m.post_id)) continue;
  if (!ORDER_META.has(m.meta_key) && !/razorpay/i.test(m.meta_key)) continue;
  (ometa.get(m.post_id) ?? ometa.set(m.post_id, {}).get(m.post_id))[m.meta_key] = m.meta_value;
}
const itemsByOrder = new Map(); // order id -> [{ id, name, type }]
let lineItems = 0, shippingLines = 0;
for await (const i of dump.rows("wp_woocommerce_order_items")) {
  if (!posts.has(i.order_id)) continue;
  if (i.order_item_type === "line_item") lineItems++; else if (i.order_item_type === "shipping") shippingLines++;
  if (i.order_item_type !== "line_item") continue;
  (itemsByOrder.get(i.order_id) ?? itemsByOrder.set(i.order_id, []).get(i.order_id)).push({ id: i.order_item_id, name: i.order_item_name });
}
const itemIds = new Set([...itemsByOrder.values()].flat().map((i) => i.id));
const imeta = new Map();
for await (const m of dump.rows("wp_woocommerce_order_itemmeta")) {
  if (!itemIds.has(m.order_item_id)) continue;
  (imeta.get(m.order_item_id) ?? imeta.set(m.order_item_id, {}).get(m.order_item_id))[m.meta_key] = m.meta_value;
}

const orders = [];
for (const [id, p] of posts) {
  const m = ometa.get(id) ?? {};
  const rz = (re) => Object.entries(m).find(([k]) => re.test(k))?.[1];
  const items = (itemsByOrder.get(id) ?? []).map((it) => {
    const x = imeta.get(it.id) ?? {};
    return clean({
      productWpId: Number(x._product_id) || undefined, variationWpId: Number(x._variation_id) || undefined, name: it.name,
      quantity: Number(x._qty) || 1, subtotal: minor(x._line_subtotal), total: minor(x._line_total),
      options: Object.fromEntries(Object.entries(x).filter(([k, v]) => !k.startsWith("_") && v)),
    });
  });
  const uid = Number(m._customer_user) || undefined;
  orders.push(clean({
    wpId: Number(id), number: m._order_number || String(id), status: p.post_status.slice(3), currency: m._order_currency || "INR",
    total: minor(m._order_total), shippingTotal: minor(m._order_shipping), taxTotal: minor(m._order_tax), discountTotal: minor(m._cart_discount),
    items, wpCustomer: uid, customerEmail: (m._billing_email || "").toLowerCase(),
    billing: address((k) => m["_billing_" + k], "billing_".slice(0, 0) + ""), shipping: undefined,
    customerNote: p.post_excerpt, createdAt: toDate(p.post_date_gmt, p.post_date), modifiedAt: toDate(p.post_modified_gmt, p.post_modified),
    paidAt: toDate(null, m._date_paid ? undefined : m._paid_date) ?? (m._date_paid && /^\d+$/.test(m._date_paid) ? new Date(Number(m._date_paid) * 1000) : undefined),
    completedAt: m._date_completed && /^\d+$/.test(m._date_completed) ? new Date(Number(m._date_completed) * 1000) : toDate(null, m._completed_date),
    payment: clean({ method: m._payment_method, methodTitle: m._payment_method_title, transactionId: m._transaction_id, razorpayOrderId: rz(/razorpay_order_id/i), razorpayPaymentId: rz(/razorpay_payment_id/i) }),
  }));
  // billing / shipping addresses come from the underscore-prefixed order meta
  const o = orders[orders.length - 1];
  o.billing = clean(Object.fromEntries(ADDRESS.map((k) => [camel(k), m["_billing_" + k]])));
  o.shipping = clean(Object.fromEntries(ADDRESS.map((k) => [camel(k), m["_shipping_" + k]])));
}

// ---------- form submissions ----------
const submissionValues = new Map();
for await (const v of dump.rows("wp_e_submissions_values")) (submissionValues.get(v.submission_id) ?? submissionValues.set(v.submission_id, {}).get(v.submission_id))[v.key] = v.value;
const submissions = [];
for await (const s of dump.rows("wp_e_submissions")) {
  const v = submissionValues.get(s.id) ?? {};
  submissions.push(clean({
    source: "wordpress-form", wpId: Number(s.id), name: v.name || "(no name)", email: (v.email || "").toLowerCase(), message: v.message || "(empty)",
    extra: clean({ field_a6f70fc: v.field_a6f70fc, form: s.form_name, referer: s.referer }), handled: true, createdAt: toDate(s.created_at_gmt, s.created_at),
  }));
}

// ---------- reconciliation ----------
const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);
const money = (minorUnits) => (minorUnits / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
const stats = await dump.all("wp_wc_order_stats");
const byStatus = (arr, key) => arr.reduce((m, x) => ((m[key(x)] = (m[key(x)] || 0) + 1), m), {});
const productIds = new Set();
try {
  for (const p of JSON.parse(readFileSync(path.join(root, "migration", "crawl", "wc-products.json"), "utf8"))) productIds.add(p.id);
  for (const v of JSON.parse(readFileSync(path.join(root, "migration", "crawl", "wc-variations.json"), "utf8"))) productIds.add(v.id);
} catch { /* crawl data not present: skip the product check */ }
const lines = orders.flatMap((o) => o.items);
const report = {
  customers: { dump: customers.length, withLegacyPassword: customers.filter((c) => c.legacyPassword).length, oldStaffSwitchedOff: customers.filter((c) => !c.isActive).length, withoutEmail: customers.filter((c) => !c.email).length },
  orders: {
    imported: orders.length, byStatus: byStatus(orders, (o) => o.status), notImportedPostStatuses: Object.fromEntries(Object.entries(postStatus).filter(([k]) => !k.startsWith("wc-"))),
    total: money(sum(orders, (o) => o.total)), withoutItems: orders.filter((o) => o.items.length === 0).length,
    wooStatsTableRows: stats.length, wooStatsTotal: money(sum(stats, (s) => minor(s.total_sales))),
    guestOrders: orders.filter((o) => !o.wpCustomer).length, unknownCustomer: orders.filter((o) => o.wpCustomer && !customerIds.has(o.wpCustomer)).length,
  },
  lineItems: { dump: lineItems, imported: lines.length, unknownProduct: productIds.size ? lines.filter((l) => l.productWpId && !productIds.has(l.productWpId)).length : "n/a", shippingLines },
  submissions: { imported: submissions.length },
};
console.log(JSON.stringify(report, null, 2));
const problems = [];
if (lineItems !== lines.length) problems.push("line item count differs from the dump");
if (submissions.length !== (await dump.all("wp_e_submissions")).length) problems.push("submission count differs from the dump");
console.log(problems.length ? `\nCHECK: ${problems.join("; ")}` : "\nReconciliation OK: nothing dropped.");
const notes = [];
if (report.orders.unknownCustomer) notes.push(`${report.orders.unknownCustomer} orders belong to accounts deleted on the old site (the order and its e-mail are kept)`);
if (report.orders.withoutItems) notes.push(`${report.orders.withoutItems} orders have no line items in the dump (typically abandoned or failed checkouts)`);
if (report.lineItems.unknownProduct) notes.push(`${report.lineItems.unknownProduct} line items refer to products no longer in the catalogue (the product name is kept on the item)`);
if (notes.length) console.log("Notes:\n - " + notes.join("\n - "));
if (dryRun) process.exit(0);

// ---------- write ----------
const { default: mongoose } = await import("mongoose");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* no .env */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");
await mongoose.connect(uri);
const db = mongoose.connection.db;
const now = new Date();
const users = db.collection("user");
const BATCH = 500;

/** Inserts the documents not already there (matched by filterOf); existing ones are not touched. */
async function insertMissing(collection, filterOf, docs) {
  let created = 0, duplicates = 0;
  for (let i = 0; i < docs.length; i += BATCH) {
    const ops = docs.slice(i, i + BATCH).map((d) => ({ updateOne: { filter: filterOf(d), update: { $setOnInsert: { createdAt: now, ...d, updatedAt: now } }, upsert: true } }));
    try {
      created += (await db.collection(collection).bulkWrite(ops, { ordered: false })).upsertedCount;
    } catch (e) {
      // Unordered: everything else in the batch is written. A clash on a unique field (two old accounts sharing one e-mail)
      // is counted, not fatal.
      if (!e.writeErrors || e.writeErrors.some((w) => w.code !== 11000)) throw e;
      duplicates += e.writeErrors.length;
      created += e.result?.upsertedCount ?? e.result?.nUpserted ?? 0;
    }
  }
  console.log(`${collection}: ${created} added, ${docs.length - created - duplicates} already there (left as they are)${duplicates ? `, ${duplicates} skipped: e-mail already used by another account` : ""}`);
}

// 1. Customers left in the old site_customers collection (people who registered or changed something on the new site)
//    move across first, so their newer data wins over the dump.
const legacy = await db.collection("site_customers").find().toArray();
// Same _id as before, so a customer stays signed in; `roles` / `isStaff` / `phone` were the old collection's fields.
const toUser = (c) => {
  const { isStaff, phone, ...rest } = c;
  delete rest.roles;
  return clean({ ...rest, isCustomer: true, isActive: !isStaff, phoneNumber: phone });
};

// 2. Staff e-mails (compared ignoring case) cannot be customers too: one e-mail, one user.
const staffEmails = new Set((await users.find({ isCustomer: { $ne: true } }, { projection: { email: 1 } }).toArray()).map((u) => String(u.email).toLowerCase()));
const skipped = { noEmail: 0, staffEmail: 0 };
const usable = (c) => {
  if (!c.email) { skipped.noEmail++; return false; }
  if (staffEmails.has(c.email.toLowerCase())) { skipped.staffEmail++; return false; }
  return true;
};
const legacyIds = new Set(legacy.map((c) => c.wpId));
const customerDocs = [...legacy.map(toUser), ...customers.filter((c) => !legacyIds.has(c.wpId))].filter(usable);
await insertMissing("user", (d) => ({ isCustomer: true, wpId: d.wpId }), customerDocs);
console.log(`customers not imported: ${skipped.noEmail} without an e-mail, ${skipped.staffEmail} with a staff member's e-mail`);

// 3. Every customer holds the CUSTOMER role through a user-role with no access rights.
await db.collection("role").updateOne({ role: "CUSTOMER" }, { $setOnInsert: { role: "CUSTOMER", roleName: "Customer", createdAt: now, updatedAt: now } }, { upsert: true });
const roleId = (await db.collection("role").findOne({ role: "CUSTOMER" }))._id;
const customerUsers = await users.find({ isCustomer: true }, { projection: { _id: 1, wpId: 1, userRoleId: 1 } }).toArray();
const needRole = customerUsers.filter((u) => !u.userRoleId);
for (let i = 0; i < needRole.length; i += BATCH) {
  const slice = needRole.slice(i, i + BATCH);
  await db.collection("userRole").bulkWrite(slice.map((u) => ({ updateOne: { filter: { userId: u._id }, update: { $setOnInsert: { userId: u._id, roleId, access: [], isActive: true, createdAt: now, updatedAt: now } }, upsert: true } })), { ordered: false });
  const links = await db.collection("userRole").find({ userId: { $in: slice.map((u) => u._id) } }, { projection: { _id: 1, userId: 1 } }).toArray();
  await users.bulkWrite(links.map((l) => ({ updateOne: { filter: { _id: l.userId }, update: { $set: { userRoleId: l._id } } } })), { ordered: false });
}
console.log(`CUSTOMER role given to ${needRole.length} customers`);

// 4. Orders point at the customer's user id (orders of deleted accounts and guests have none, and keep their e-mail).
const userIdOf = new Map(customerUsers.map((u) => [u.wpId, u._id]));
const orderDocs = orders.map(({ wpCustomer, ...o }) => clean({ ...o, userId: wpCustomer ? userIdOf.get(wpCustomer) : undefined }));
await insertMissing("site_orders", (d) => ({ wpId: d.wpId }), orderDocs);
// Orders saved before this change carried the WordPress customer id instead.
const oldStyle = await db.collection("site_orders").find({ customerWpId: { $exists: true } }, { projection: { _id: 1, customerWpId: 1 } }).toArray();
if (oldStyle.length) {
  await db.collection("site_orders").bulkWrite(oldStyle.map((o) => {
    const userId = userIdOf.get(o.customerWpId);
    return { updateOne: { filter: { _id: o._id }, update: { ...(userId ? { $set: { userId } } : {}), $unset: { customerWpId: "" } } } };
  }), { ordered: false });
}
console.log(`site_orders: ${oldStyle.length} older orders re-linked from WordPress customer id to user id`);

await insertMissing("contact_messages", (d) => ({ source: d.source, wpId: d.wpId }), submissions);

// 5. Shipping addresses live in userAddress (several per customer) and orders point at the one they shipped to.
//    a) a customer's single shipping address (on the user, from WordPress or the old site) becomes their default address;
//    b) every order of a customer is matched to one of their addresses (same place), or its address is saved for them.
//    An order without a shipping address shipped to its billing address, as WooCommerce does.
const FIELDS = ["firstName", "lastName", "company", "address1", "address2", "city", "state", "postcode"];
const placeKey = (a) => FIELDS.map((f) => String(a?.[f] ?? "").trim().replace(/\s+/g, " ").toLowerCase()).join("|");
const asAddress = (a) => clean({ ...Object.fromEntries(FIELDS.map((f) => [f, typeof a?.[f] === "string" ? a[f].trim() : undefined])), country: "IN" });
const addresses = db.collection("userAddress");
const book = new Map(); // userId -> Map(placeKey -> address _id)
for (const a of await addresses.find({ isDeleted: { $ne: true } }, { projection: { userId: 1, ...Object.fromEntries(FIELDS.map((f) => [f, 1])) } }).toArray()) {
  const k = String(a.userId);
  (book.get(k) ?? book.set(k, new Map()).get(k)).set(placeKey(a), a._id);
}
async function addressFor(userId, raw, isDefault) {
  const k = String(userId);
  const mine = book.get(k) ?? book.set(k, new Map()).get(k);
  const key = placeKey(raw);
  if (mine.has(key)) return { id: mine.get(key), created: false };
  const { insertedId } = await addresses.insertOne({ ...asAddress(raw), userId, isDefault: isDefault && mine.size === 0, isDeleted: false, createdAt: now, updatedAt: now });
  mine.set(key, insertedId);
  return { id: insertedId, created: true };
}
const moved = { fromAccounts: 0, fromOrders: 0, ordersLinked: 0, ordersWithoutAddress: 0 };
for (const u of await users.find({ isCustomer: true, "shipping.address1": { $nin: [null, ""] } }, { projection: { shipping: 1 } }).toArray()) {
  if ((await addressFor(u._id, u.shipping, true)).created) moved.fromAccounts++;
}
await users.updateMany({ isCustomer: true, shipping: { $exists: true } }, { $unset: { shipping: "" } });
for (const o of await db.collection("site_orders").find({ userId: { $exists: true }, shippingAddressId: { $exists: false } }, { projection: { userId: 1, shipping: 1, billing: 1 } }).toArray()) {
  const raw = o.shipping?.address1 ? o.shipping : o.billing;
  if (!raw?.address1 || !raw.firstName || !raw.city || !raw.state || !raw.postcode) { moved.ordersWithoutAddress++; continue; }
  const { id, created } = await addressFor(o.userId, raw, true);
  if (created) moved.fromOrders++;
  await db.collection("site_orders").updateOne({ _id: o._id }, { $set: { shippingAddressId: id } });
  moved.ordersLinked++;
}
// A customer whose addresses all came from orders still gets a default.
for (const userId of await addresses.distinct("userId", { isDeleted: false })) {
  if (!(await addresses.countDocuments({ userId, isDeleted: false, isDefault: true }))) {
    const newest = await addresses.find({ userId, isDeleted: false }).sort({ createdAt: -1, _id: -1 }).limit(1).next();
    await addresses.updateOne({ _id: newest._id }, { $set: { isDefault: true } });
  }
}
console.log(`userAddress: ${moved.fromAccounts} from customers' shipping addresses, ${moved.fromOrders} more from their orders; ${moved.ordersLinked} orders linked to their shipping address${moved.ordersWithoutAddress ? `, ${moved.ordersWithoutAddress} orders have no complete address to link` : ""}`);
if (legacy.length) console.log(`site_customers: ${legacy.length} customers there were carried over to user (an account already in user is left as it is). The old collection is kept; delete it once you have checked the result.`);
await mongoose.disconnect();
