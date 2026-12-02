import mongoose, { isValidObjectId, Types, type QueryFilter, type Model, type PipelineStage } from "mongoose";
import dbConnect from "@/lib/mongoose";
import type { DashboardViewer } from "../middleware/dashboardAdmin";
import { ApiError } from "../middleware/errorHandler";
import District from "../models/District";
import Membership, { type IMembership } from "../models/Membership";
import Subscription, { type ISubscription } from "../models/Subscription";
import ThulirMember, { type IThulirMember } from "../models/ThulirMember";
import User from "../models/User";
import { escapeRegex } from "../utils/helpers";

const DASHBOARD_CHARTS = ["subscription-status", "expiring", "thulir", "membership", "topics"] as const;
type DashboardChart = (typeof DASHBOARD_CHARTS)[number];
type ChartBar = { key: string; label: string; count: number };
type RecordKind = "subscription" | "thulir" | "membership";

type SubscriptionRow = {
  id: string; subUniqueId: string; subscriberName: string; email: string; product: string; category: string;
  testType: string; status: string; subscriptionStatus: string; numberOfSubscription: number;
  price: number | null; discountPercentage: number; totalPrice: number | null; autoRenewal: boolean;
  district: string; state: string; startDate: string | null; endDate: string | null; extendedDate: string | null;
};
type MemberBase = {
  id: string; uniqueId: string; district: string; city: string; isActive: boolean; paymentStatus: string;
  paymentReferenceId: string; razorpayPaymentId: string; razorpayOrderId: string; updatedAt: string | null;
};
type ThulirRow = MemberBase & {
  email: string; registrationNumber: string; schoolName: string; schoolType: string; homeLocation: string; homeName: string;
  address: string; guideTeacher: string; childCoordinatorName: string; districtCoordinatorName: string; registrationDate: string | null;
};
type MembershipRow = MemberBase & {
  name: string; mobileNumber: string; age: number | null; occupation: string; workLocation: string; residentialAddress: string;
  pinCode: string; guardianName: string; createdAt: string | null;
};
type Row = SubscriptionRow | ThulirRow | MembershipRow;
type RecordsPage = { kind: RecordKind; title: string; items: Row[]; total: number; page: number; pageSize: number };

const SUBSCRIPTION_STATUSES = ["OnHold", "Approved", "New"];
const MEMBER_BARS = [{ key: "New", label: "New" }, { key: "Active", label: "Active" }, { key: "InActive", label: "InActive" }];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CHART_TITLES: Record<DashboardChart, string> = {
  "subscription-status": "Subscription Status",
  expiring: "Expiring Subscriptions",
  thulir: "Thulir Members",
  membership: "TNSF Membership",
  topics: "Subscription Analytics",
};
const PAGE_SIZES = [10, 20, 50];
const EXPORT_LIMIT = 5000;
const TOPIC_LIMIT = 20;
const EXPIRING_MONTHS = 6;
// The old portal's rule for a payment reference typed in by an admin.
const REFERENCE_RE = /^[a-zA-Z0-9_\-/]{10,30}$/;
// Months and "today" follow Indian time, whatever the server's time zone.
const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;

type ScopedDistrict = { id: Types.ObjectId; name: string } | null;
type Scope = { viewer: DashboardViewer; district: ScopedDistrict; districtIds: Types.ObjectId[] };
type Month = { key: string; label: string; start: Date; end: Date };

const istNow = () => new Date(Date.now() + IST_OFFSET_MS);
const istDate = (y: number, m: number, d = 1) => new Date(Date.UTC(y, m, d) - IST_OFFSET_MS);
const iso = (d: Date | null | undefined) => (d ? new Date(d).toISOString() : null);
const s = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const money = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** This month and the next five (Indian time): the buckets of the "Expiring Subscriptions" chart. */
function expiringMonths(): Month[] {
  const now = istNow();
  return Array.from({ length: EXPIRING_MONTHS }, (_, i) => {
    const y = now.getUTCFullYear() + Math.floor((now.getUTCMonth() + i) / 12);
    const m = (now.getUTCMonth() + i) % 12;
    return { key: `${y}-${String(m + 1).padStart(2, "0")}`, label: MONTHS[m], start: istDate(y, m), end: istDate(y, m + 1) };
  });
}

function startOfTodayIst(): Date {
  const now = istNow();
  return istDate(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

function parseChart(value: string): DashboardChart {
  if (!(DASHBOARD_CHARTS as readonly string[]).includes(value)) throw new ApiError("This chart does not exist.", 404);
  return value as DashboardChart;
}

const kindOf = (chart: DashboardChart): RecordKind => (chart === "thulir" ? "thulir" : chart === "membership" ? "membership" : "subscription");

/** The viewer's tenant, its active districts and the district they picked (none = all of them). */
async function scopeFor(viewer: DashboardViewer, districtId: string | null | undefined): Promise<Scope> {
  await dbConnect();
  const districts = await District.find({ tenantId: viewer.tenantId, isActive: true }).select("_id districtName").lean();
  const picked = districtId && districtId !== "all" ? districtId : null;
  if (!picked) return { viewer, district: null, districtIds: districts.map((d) => d._id) };
  if (!isValidObjectId(picked)) throw new ApiError("Please choose a district from the list.", 400);
  const found = districts.find((d) => String(d._id) === picked);
  if (!found) throw new ApiError("This district could not be found. Reload the page and choose it again.", 404);
  return { viewer, district: { id: found._id, name: found.districtName }, districtIds: [found._id] };
}

/** Live subscriptions of the scope. A subscription belongs to the tenant through its district. */
const subscriptionBase = (scope: Scope): QueryFilter<ISubscription> => ({ isActive: true, districtId: { $in: scope.districtIds } });

/** Thulir and membership records name their district instead of linking to it. */
const memberBase = (scope: Scope) => ({ tenantId: scope.viewer.tenantId, ...(scope.district ? { district: scope.district.name } : {}) });

function memberBarFilter(chart: "thulir" | "membership", bar: string, scope: Scope) {
  const base = memberBase(scope);
  if (bar === "Active") return { ...base, isActive: true };
  if (bar === "InActive") return { ...base, isActive: false };
  // "New" is the last 24 hours for Thulir and today for memberships, as in the old portal.
  if (bar === "New") return { ...base, createdAt: { $gte: chart === "thulir" ? new Date(Date.now() - DAY_MS) : startOfTodayIst() } };
  throw new ApiError("Please choose a bar on the chart.", 400);
}

function subscriptionBarFilter(chart: DashboardChart, bar: string, scope: Scope): QueryFilter<ISubscription> {
  const base = subscriptionBase(scope);
  if (chart === "subscription-status" && SUBSCRIPTION_STATUSES.includes(bar)) return { ...base, status: "Active", subscriptionStatus: bar };
  if (chart === "expiring") {
    const month = expiringMonths().find((m) => m.key === bar);
    if (month) return { ...base, endDate: { $gte: new Date(Math.max(Date.now(), month.start.getTime())), $lt: month.end } };
  }
  if (chart === "topics" && isValidObjectId(bar)) return { ...base, productId: new Types.ObjectId(bar) };
  throw new ApiError("Please choose a bar on the chart.", 400);
}

const memberModel = (kind: "thulir" | "membership") => (kind === "thulir" ? ThulirMember : Membership) as Model<IThulirMember | IMembership>;

async function productTitle(id: string): Promise<string> {
  const db = mongoose.connection.db;
  const product = db ? await db.collection("product").findOne({ _id: new Types.ObjectId(id) }, { projection: { title: 1 } }) : null;
  return s(product?.title) || "Untitled product";
}

async function barLabel(chart: DashboardChart, bar: string): Promise<string> {
  if (chart === "expiring") return expiringMonths().find((m) => m.key === bar)?.label ?? bar;
  if (chart === "topics") return productTitle(bar);
  return bar;
}

const lookupOne = (from: string, localField: string, as: string, project: Record<string, 1>): PipelineStage.FacetPipelineStage[] => [
  { $lookup: { from, localField, foreignField: "_id", as, pipeline: [{ $project: project }] } },
  { $set: { [as]: { $first: `$${as}` } } },
];

// Names and details are looked up only for the rows of the page asked for.
const SUBSCRIPTION_DETAILS: PipelineStage.FacetPipelineStage[] = [
  ...lookupOne("product", "productId", "product", { title: 1 }),
  ...lookupOne("category", "categoryId", "category", { categoryName: 1 }),
  ...lookupOne("district", "districtId", "district", { districtName: 1 }),
  ...lookupOne("state", "stateId", "state", { stateName: 1 }),
  { $lookup: { from: "subscriber", localField: "_id", foreignField: "subscriptionId", as: "subscriber", pipeline: [{ $limit: 1 }, { $project: { firstName: 1, lastName: 1, email: 1 } }] } },
  { $set: { subscriber: { $first: "$subscriber" } } },
];

type SubscriptionDoc = ISubscription & {
  product?: { title?: string }; category?: { categoryName?: string }; district?: { districtName?: string };
  state?: { stateName?: string }; subscriber?: { firstName?: string; lastName?: string; email?: string };
};

function toSubscriptionRow(d: SubscriptionDoc): SubscriptionRow {
  return {
    id: String(d._id),
    subUniqueId: s(d.subUniqueId),
    subscriberName: [d.subscriber?.firstName, d.subscriber?.lastName].filter(Boolean).join(" "),
    email: s(d.subscriber?.email),
    product: s(d.product?.title),
    category: s(d.category?.categoryName),
    testType: d.testType ? (d.testType.online ? "Online" : "Offline") : "",
    status: s(d.status),
    subscriptionStatus: s(d.subscriptionStatus),
    numberOfSubscription: d.numberOfSubscription || 1,
    price: money(d.price),
    discountPercentage: d.discountPercentage ?? 0,
    totalPrice: money(d.totalPrice) ?? money(d.price),
    autoRenewal: !!d.autoRenewal,
    district: s(d.district?.districtName),
    state: s(d.state?.stateName),
    startDate: iso(d.startDate),
    endDate: iso(d.endDate),
    extendedDate: iso(d.extendedDate),
  };
}

const memberCommon = (d: IThulirMember | IMembership): MemberBase => ({
  id: String(d._id),
  uniqueId: s(d.uniqueId),
  district: s(d.district),
  city: s(d.city),
  isActive: !!d.isActive,
  paymentStatus: s(d.paymentStatus) || "Pending",
  paymentReferenceId: s(d.paymentReferenceId),
  razorpayPaymentId: s(d.razorpayPaymentId),
  razorpayOrderId: s(d.razorpayOrderId),
  updatedAt: iso(d.updatedAt),
});

const toThulirRow = (d: IThulirMember): ThulirRow => ({
  ...memberCommon(d),
  email: s(d.email), registrationNumber: s(d.registrationNumber), schoolName: s(d.schoolName), schoolType: s(d.schoolType),
  homeLocation: s(d.homeLocation), homeName: s(d.homeName), address: s(d.address), guideTeacher: s(d.guideTeacher),
  childCoordinatorName: s(d.childCoordinatorName), districtCoordinatorName: s(d.districtCoordinatorName), registrationDate: iso(d.registrationDate),
});

const toMembershipRow = (d: IMembership): MembershipRow => ({
  ...memberCommon(d),
  name: s(d.name), mobileNumber: s(d.mobileNumber), age: typeof d.age === "number" ? d.age : null, occupation: s(d.occupation),
  workLocation: s(d.workLocation), residentialAddress: s(d.residentialAddress), pinCode: s(d.pinCode), guardianName: s(d.guardianName),
  createdAt: iso(d.createdAt),
});

async function findRows(chart: DashboardChart, bar: string, scope: Scope, skip: number, limit: number): Promise<{ items: Row[]; total: number }> {
  const kind = kindOf(chart);
  if (kind === "subscription") {
    const [result] = await Subscription.aggregate<{ total: { n: number }[]; rows: SubscriptionDoc[] }>([
      { $match: subscriptionBarFilter(chart, bar, scope) },
      { $sort: { createdAt: -1, _id: -1 } },
      { $facet: { total: [{ $count: "n" }], rows: [{ $skip: skip }, { $limit: limit }, ...SUBSCRIPTION_DETAILS] } },
    ]);
    return { items: (result?.rows ?? []).map(toSubscriptionRow), total: result?.total[0]?.n ?? 0 };
  }
  const filter = memberBarFilter(kind, bar, scope);
  const model = memberModel(kind);
  const [docs, total] = await Promise.all([model.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(), model.countDocuments(filter)]);
  const items = kind === "thulir" ? (docs as IThulirMember[]).map(toThulirRow) : (docs as IMembership[]).map(toMembershipRow);
  return { items, total };
}

// Spreadsheet columns, as the old portal's Excel export had them.
const dateIn = (v: string | null) => (v ? new Date(v).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "");
const rupees = (v: number | null) => (v == null ? "" : String(v));
const yesNo = (v: boolean) => (v ? "Yes" : "No");
type Column<R> = [string, (r: R) => string | number];
const SUBSCRIPTION_CSV: Column<SubscriptionRow>[] = [
  ["Subscription Id", (r) => r.subUniqueId], ["Subscriber Name", (r) => r.subscriberName], ["Email", (r) => r.email],
  ["Subscription", (r) => r.product], ["Subscription Type", (r) => r.category], ["Test Type", (r) => r.testType],
  ["Start Date", (r) => dateIn(r.startDate)], ["Expire Date", (r) => dateIn(r.endDate)], ["Subscription Status", (r) => r.subscriptionStatus],
  ["Status", (r) => r.status], ["Number of Subscription", (r) => r.numberOfSubscription], ["Type", (r) => (r.numberOfSubscription > 1 ? "Bulk" : "Single")],
  ["Price (Rs)", (r) => rupees(r.price)], ["Discount Percentage", (r) => r.discountPercentage], ["Total Price (Rs)", (r) => rupees(r.totalPrice)],
  ["Auto Renewal", (r) => (r.autoRenewal ? "Enabled" : "Disabled")], ["District", (r) => r.district], ["State", (r) => r.state],
];
const THULIR_CSV: Column<ThulirRow>[] = [
  ["Id", (r) => r.uniqueId], ["Email", (r) => r.email], ["District", (r) => r.district], ["City", (r) => r.city],
  ["School Name", (r) => r.schoolName], ["School Type", (r) => r.schoolType], ["Home Location", (r) => r.homeLocation],
  ["Home Name", (r) => r.homeName], ["Registration Number", (r) => r.registrationNumber], ["Address", (r) => r.address],
  ["Guide Teacher", (r) => r.guideTeacher], ["Child Coordinator Name", (r) => r.childCoordinatorName],
  ["District Coordinator Name", (r) => r.districtCoordinatorName], ["Is Active", (r) => yesNo(r.isActive)], ["Payment Status", (r) => r.paymentStatus],
];
const MEMBERSHIP_CSV: Column<MembershipRow>[] = [
  ["Id", (r) => r.uniqueId], ["Name", (r) => r.name], ["Mobile Number", (r) => r.mobileNumber], ["Age", (r) => r.age ?? ""],
  ["Occupation", (r) => r.occupation], ["District", (r) => r.district], ["City", (r) => r.city], ["Work Location", (r) => r.workLocation],
  ["Residential Address", (r) => r.residentialAddress], ["Pin Code", (r) => r.pinCode], ["Guardian Name", (r) => r.guardianName],
  ["Is Active", (r) => yesNo(r.isActive)], ["Payment Status", (r) => r.paymentStatus], ["Joined", (r) => dateIn(r.createdAt)],
];

/** One CSV cell. A leading = + - @ is neutralised so a spreadsheet never runs the text as a formula. */
function csvCell(v: string | number): string {
  const text = String(v);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

const csvLines = <R>(columns: Column<R>[], rows: R[]) => [columns.map(([h]) => csvCell(h)).join(","), ...rows.map((r) => columns.map(([, get]) => csvCell(get(r))).join(","))];

export class DashboardService {
  /** The tenant's active districts, by name: the choices of each chart's district filter. */
  static async districts(viewer: DashboardViewer): Promise<{ id: string; name: string }[]> {
    await dbConnect();
    const rows = await District.find({ tenantId: viewer.tenantId, isActive: true }).select("districtName").sort({ districtName: 1 }).lean();
    return rows.map((d) => ({ id: String(d._id), name: d.districtName }));
  }

  /** One chart's bars for the tenant, or for one of its districts. */
  static async chart(viewer: DashboardViewer, chartName: string, districtId?: string | null): Promise<{ chart: DashboardChart; title: string; bars: ChartBar[] }> {
    const chart = parseChart(chartName);
    const scope = await scopeFor(viewer, districtId);
    const title = CHART_TITLES[chart];
    if (chart === "topics") {
      const groups = await Subscription.aggregate<{ _id: Types.ObjectId; count: number; title?: string }>([
        { $match: { ...subscriptionBase(scope), productId: { $ne: null } } },
        { $group: { _id: "$productId", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: TOPIC_LIMIT },
        { $lookup: { from: "product", localField: "_id", foreignField: "_id", as: "p", pipeline: [{ $project: { title: 1 } }] } },
        { $project: { count: 1, title: { $first: "$p.title" } } },
      ]);
      return { chart, title, bars: groups.map((g) => ({ key: String(g._id), label: s(g.title) || "Untitled product", count: g.count })) };
    }
    if (chart === "thulir" || chart === "membership") {
      const model = memberModel(chart);
      const counts = await Promise.all(MEMBER_BARS.map((b) => model.countDocuments(memberBarFilter(chart, b.key, scope))));
      return { chart, title, bars: MEMBER_BARS.map((b, i) => ({ ...b, count: counts[i] })) };
    }
    const keys = chart === "expiring" ? expiringMonths().map((m) => ({ key: m.key, label: m.label })) : SUBSCRIPTION_STATUSES.map((k) => ({ key: k, label: k }));
    const counts = await Promise.all(keys.map((k) => Subscription.countDocuments(subscriptionBarFilter(chart, k.key, scope))));
    return { chart, title, bars: keys.map((k, i) => ({ ...k, count: counts[i] })) };
  }

  /** One page of the records behind a bar, newest first. */
  static async records(viewer: DashboardViewer, chartName: string, opts: { bar: string; district?: string | null; page?: number; pageSize?: number }): Promise<RecordsPage> {
    const chart = parseChart(chartName);
    const scope = await scopeFor(viewer, opts.district);
    const pageSize = PAGE_SIZES.includes(Number(opts.pageSize)) ? Number(opts.pageSize) : PAGE_SIZES[0];
    const page = Math.max(1, Math.min(10_000, Math.floor(Number(opts.page) || 1)));
    const { items, total } = await findRows(chart, opts.bar, scope, (page - 1) * pageSize, pageSize);
    return { kind: kindOf(chart), title: `${await barLabel(chart, opts.bar)} - ${CHART_TITLES[chart]}`, items, total, page, pageSize };
  }

  /** Every record behind a bar (at most 5000) as a CSV file that Excel opens. */
  static async exportCsv(viewer: DashboardViewer, chartName: string, opts: { bar: string; district?: string | null }): Promise<{ filename: string; csv: string }> {
    const chart = parseChart(chartName);
    const scope = await scopeFor(viewer, opts.district);
    const { items } = await findRows(chart, opts.bar, scope, 0, EXPORT_LIMIT);
    const kind = kindOf(chart);
    const lines =
      kind === "thulir" ? csvLines(THULIR_CSV, items as ThulirRow[]) : kind === "membership" ? csvLines(MEMBERSHIP_CSV, items as MembershipRow[]) : csvLines(SUBSCRIPTION_CSV, items as SubscriptionRow[]);
    const title = `${await barLabel(chart, opts.bar)} - ${CHART_TITLES[chart]}`;
    // The byte-order mark makes Excel read Tamil names as UTF-8.
    return { filename: `${title.replace(/[^\w\- ]+/g, "").trim() || "dashboard"}.csv`, csv: `﻿${lines.join("\r\n")}\r\n` };
  }

  /**
   * Activates or deactivates a Thulir member or a TNSF member. Activating someone whose payment is not on record
   * (pending, or no payment details at all) needs the payment reference the admin received, which completes the payment.
   */
  static async setMemberStatus(viewer: DashboardViewer, kind: "thulir" | "membership", id: string, body: Record<string, unknown>): Promise<ThulirRow | MembershipRow> {
    if (!isValidObjectId(id)) throw new ApiError("This member could not be found.", 404);
    if (typeof body.isActive !== "boolean") throw new ApiError("Please choose Active or Inactive.", 400);
    await dbConnect();
    const model = memberModel(kind);
    const filter = { _id: new Types.ObjectId(id), tenantId: viewer.tenantId };
    const member = await model.findOne(filter).lean();
    if (!member) throw new ApiError("This member could not be found.", 404);

    const update: Partial<IThulirMember & IMembership> = { isActive: body.isActive, updatedAt: new Date(), updatedBy: new Types.ObjectId(viewer.userId) };
    const hasPayment = member.paymentStatus !== "Pending" && !!(member.paymentReferenceId || member.razorpayPaymentId);
    if (body.isActive && !hasPayment) {
      const reference = typeof body.paymentReferenceId === "string" ? body.paymentReferenceId.trim() : "";
      if (!reference) throw new ApiError("Enter the payment reference ID to activate this member.", 400);
      if (!REFERENCE_RE.test(reference)) throw new ApiError("The payment reference ID must be 10 to 30 letters, numbers, dashes, underscores or slashes.", 400);
      update.paymentReferenceId = reference;
      update.paymentStatus = "Completed";
    }
    const saved = await model.findOneAndUpdate(filter, { $set: update }, { new: true }).lean();
    if (!saved) throw new ApiError("This member could not be found.", 404);
    return kind === "thulir" ? toThulirRow(saved as IThulirMember) : toMembershipRow(saved as IMembership);
  }

  /**
   * Membership List: the tenant's memberships, newest first, with search (name, mobile or membership number), district,
   * status and source filters. Website members carry the e-mail of the account that sent the form.
   */
  static async membershipList(viewer: DashboardViewer, opts: { q?: string | null; district?: string | null; status?: string | null; source?: string | null; page?: number; pageSize?: number }) {
    const scope = await scopeFor(viewer, opts.district);
    const filter: Record<string, unknown> = memberBase(scope);
    const q = (opts.q ?? "").trim().slice(0, 100);
    if (q) {
      const re = { $regex: escapeRegex(q), $options: "i" };
      filter.$or = [{ name: re }, { mobileNumber: re }, { uniqueId: re }];
    }
    if (opts.status === "active") filter.isActive = true;
    else if (opts.status === "inactive") filter.isActive = false;
    if (opts.source === "website") filter.userId = { $exists: true };
    else if (opts.source === "portal") filter.userId = { $exists: false };
    const pageSize = PAGE_SIZES.includes(Number(opts.pageSize)) ? Number(opts.pageSize) : PAGE_SIZES[0];
    const page = Math.max(1, Math.min(10_000, Math.floor(Number(opts.page)) || 1));
    const [docs, total] = await Promise.all([
      Membership.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      Membership.countDocuments(filter),
    ]);
    const userIds = docs.map((d) => d.userId).filter((id): id is Types.ObjectId => !!id);
    const users = userIds.length ? await User.find({ _id: { $in: userIds } }).select("email").lean() : [];
    const emailOf = new Map(users.map((u) => [String(u._id), s(u.email)]));
    const items = docs.map((d) => ({
      ...toMembershipRow(d),
      state: s(d.state),
      interestedArea: s(d.interestedArea),
      participation: s(d.participation),
      accountEmail: d.userId ? emailOf.get(String(d.userId)) ?? "" : "",
      source: d.userId ? ("website" as const) : ("portal" as const),
    }));
    return { items, total, page, pageSize };
  }
}
