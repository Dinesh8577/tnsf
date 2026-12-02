import ExcelJS from "exceljs";
import { isValidObjectId, Types, type PipelineStage } from "mongoose";
import PDFDocument from "pdfkit";
import validator from "validator";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import type { StaffRole, StaffViewer } from "../middleware/staffAccess";
import District from "../models/District";
import Membership from "../models/Membership";
import Role from "../models/Role";
import State from "../models/State";
import User from "../models/User";
import UserRole from "../models/UserRole";
import CONSTANT from "../utils/const";
import { escapeRegex } from "../utils/helpers";

type UserKind = "state" | "district";
type DistrictRef = { id: string; name: string };
/** Staff of the old portal, a website customer, or a member (old-portal MEMBER role, or a customer who sent the membership form). */
type UserType = "staff" | "customer" | "member";
type UserRow = {
  id: string; firstName: string; lastName: string; name: string; email: string; phoneNumber: string;
  role: string; roleName: string; isActive: boolean; stateName: string; districts: DistrictRef[];
  type: UserType; membershipNumber: string;
};
type ListQuery = { page?: unknown; pageSize?: unknown; name?: unknown; email?: unknown; phoneNumber?: unknown; districtId?: unknown; type?: unknown; sortBy?: unknown; sortOrder?: unknown };
type RoleOption = { id: string; role: string; roleName: string };
type UserOptions = {
  role: StaffRole; canCreate: boolean; grantable: string[]; lockedStateId: string | null;
  roles: Record<UserKind, RoleOption[]>;
  states: { id: string; name: string }[];
  districts: { id: string; name: string; stateId: string | null }[];
};
type ExportFile = { filename: string; contentType: string; body: Buffer };

const { SUPER_ADMIN_ROLE, STATE_ADMIN_ROLE, STATE_MEMBER_ROLE, DISTRICT_ADMIN_ROLE, DISTRICT_MEMBER_ROLE } = CONSTANT;
const STATE_ROLES: string[] = [STATE_ADMIN_ROLE, STATE_MEMBER_ROLE];
const DISTRICT_ROLES: string[] = [DISTRICT_ADMIN_ROLE, DISTRICT_MEMBER_ROLE];
// The old portal's members and the website's customers are not staff. Only the super admin sees them in the users list
// (they belong to no state or district, so state and district staff see staff only).
const MEMBER_ROLE = "MEMBER";
const NON_STAFF_ROLES = [MEMBER_ROLE, CONSTANT.CUSTOMER_ROLE];
const USER_TYPES: UserType[] = ["staff", "customer", "member"];

// Which roles each staff role may create (the old portal's rules, from its API and its forms).
const CREATABLE_ROLES: Record<StaffRole, string[]> = {
  [SUPER_ADMIN_ROLE]: [...STATE_ROLES, ...DISTRICT_ROLES],
  [STATE_ADMIN_ROLE]: [...STATE_ROLES, ...DISTRICT_ROLES],
  [STATE_MEMBER_ROLE]: [STATE_MEMBER_ROLE, ...DISTRICT_ROLES],
  [DISTRICT_ADMIN_ROLE]: [...DISTRICT_ROLES],
  [DISTRICT_MEMBER_ROLE]: [DISTRICT_MEMBER_ROLE],
};
// Permissions that can be ticked on the form; view and common_access are always given.
const OPTIONAL_ACCESS = [CONSTANT.CREATE_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS, CONSTANT.APPROVE_ACCESS];
const BASE_ACCESS = [CONSTANT.VIEW_ACCESS, CONSTANT.COMMON_ACCESS];

const PAGE_SIZES = [5, 10, 20, 50];
const EXPORT_LIMIT = 5000;
const MAX_SEARCH = 100;
const MAX_DISTRICTS = 200;
const SORT_FIELDS: Record<string, string> = { name: "u.firstName", email: "u.email", roleName: "r.roleName", phoneNumber: "u.phoneNumber" };
// Same rule as the user model (and the old portal): 6+ characters with upper, lower, digit and symbol.
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}[\]:";'<>?,./]).{6,128}$/;
const PHONE = /^\d{10}$/;
const EXPORT_COLUMNS = ["First Name", "Last Name", "Email", "Role", "Phone Number", "Status", "State", "District"];
// PDF column widths in points (A4 landscape, 30pt margins: 782pt to share), the old portal's proportions.
const PDF_WIDTHS = [70, 70, 150, 80, 75, 50, 70, 217];

const oid = (id: string) => new Types.ObjectId(id);
const isStateRole = (role: string) => STATE_ROLES.includes(role);
const isDistrictRole = (role: string) => DISTRICT_ROLES.includes(role);

function text(value: unknown, label: string, max: number, required = true): string {
  if (value === undefined || value === null || value === "") {
    if (required) throw new ApiError(`Enter the ${label}.`, 400);
    return "";
  }
  if (typeof value !== "string") throw new ApiError(`The ${label} must be text.`, 400);
  const trimmed = value.trim();
  if (required && !trimmed) throw new ApiError(`Enter the ${label}.`, 400);
  if (trimmed.length > max) throw new ApiError(`The ${label} can be at most ${max} characters.`, 400);
  return trimmed;
}

function objectId(value: unknown, label: string): string {
  if (typeof value !== "string" || !isValidObjectId(value)) throw new ApiError(`Choose a valid ${label}.`, 400);
  return value;
}

function idList(value: unknown, label: string): string[] {
  if (!Array.isArray(value)) throw new ApiError(`Choose at least one ${label}.`, 400);
  if (value.length > MAX_DISTRICTS) throw new ApiError(`Choose at most ${MAX_DISTRICTS} ${label}s.`, 400);
  return [...new Set(value.map((v) => objectId(v, label)))];
}

/** Districts the viewer may see and assign: the tenant's, their state's, or their own, active ones only. */
async function scopeDistricts(viewer: StaffViewer) {
  const filter: Record<string, unknown> = { tenantId: viewer.tenantId, isActive: true };
  if (isStateRole(viewer.role)) filter.stateId = viewer.stateId ? oid(viewer.stateId) : null;
  else if (isDistrictRole(viewer.role)) filter._id = { $in: viewer.districtIds.filter(isValidObjectId).map(oid) };
  return District.find(filter).sort({ districtName: 1 }).lean();
}

/** Match on userRole for the users the viewer may see (the old portal: tenant, state, or the viewer's districts). */
async function scopeMatch(viewer: StaffViewer, districtId: string | null): Promise<Record<string, unknown>> {
  const inDistricts = (ids: Types.ObjectId[]) => [{ districtIds: { $in: ids } }, { districtId: { $in: ids } }];
  if (districtId) {
    const allowed = await scopeDistricts(viewer);
    if (!allowed.some((d) => String(d._id) === districtId)) throw new ApiError("That district was not found.", 404);
    return { $or: inDistricts([oid(districtId)]) };
  }
  if (viewer.role === SUPER_ADMIN_ROLE) return {};
  if (isStateRole(viewer.role)) {
    if (!viewer.stateId) return { _id: null };
    const stateDistricts = await District.find({ tenantId: viewer.tenantId, stateId: oid(viewer.stateId) }, { _id: 1 }).lean();
    return { $or: [{ stateId: oid(viewer.stateId) }, ...inDistricts(stateDistricts.map((d) => d._id))] };
  }
  return { $or: inDistricts(viewer.districtIds.filter(isValidObjectId).map(oid)) };
}

function searchMatch(query: ListQuery): Record<string, unknown> {
  const match: Record<string, unknown> = {};
  const name = typeof query.name === "string" ? query.name.trim().slice(0, MAX_SEARCH) : "";
  if (name) {
    // Every word must appear in the first or last name ("Kumar R" finds "R Kumar").
    match.$and = name.split(/\s+/).map((part) => {
      const re = { $regex: escapeRegex(part), $options: "i" };
      return { $or: [{ "u.firstName": re }, { "u.lastName": re }] };
    });
  }
  for (const field of ["email", "phoneNumber"] as const) {
    const value = typeof query[field] === "string" ? (query[field] as string).trim().slice(0, MAX_SEARCH) : "";
    if (value) match[`u.${field}`] = { $regex: escapeRegex(value), $options: "i" };
  }
  return match;
}

/**
 * userRole → user, role, districts and state. The super admin sees the tenant's staff and members and every website
 * customer (customers carry no tenant); other staff see only the staff of their tenant. `type` narrows the list.
 */
function rowsPipeline(viewer: StaffViewer, scope: Record<string, unknown>, search: Record<string, unknown>, type: UserType | null): PipelineStage[] {
  const everyone = viewer.role === SUPER_ADMIN_ROLE;
  return [
    { $match: { isActive: true, ...scope } },
    { $lookup: { from: User.collection.name, localField: "userId", foreignField: "_id", as: "u" } },
    { $unwind: "$u" },
    { $match: { ...(everyone ? { $or: [{ "u.tenantId": viewer.tenantId }, { "u.isCustomer": true }] } : { "u.tenantId": viewer.tenantId, "u.isCustomer": { $ne: true } }), ...search } },
    { $lookup: { from: Role.collection.name, localField: "roleId", foreignField: "_id", as: "r" } },
    { $unwind: { path: "$r", preserveNullAndEmptyArrays: true } },
    ...(everyone ? [] : [{ $match: { "r.role": { $nin: NON_STAFF_ROLES } } }]),
    { $lookup: { from: Membership.collection.name, localField: "u._id", foreignField: "userId", as: "m" } },
    {
      $addFields: {
        type: {
          $cond: [
            { $eq: ["$u.isCustomer", true] },
            { $cond: [{ $gt: [{ $size: "$m" }, 0] }, "member", "customer"] },
            { $cond: [{ $eq: ["$r.role", MEMBER_ROLE] }, "member", "staff"] },
          ],
        },
      },
    },
    ...(type ? [{ $match: { type } }] : []),
    {
      $addFields: {
        allDistrictIds: { $setUnion: [{ $ifNull: ["$districtIds", []] }, { $cond: [{ $ifNull: ["$districtId", false] }, ["$districtId"], []] }] },
      },
    },
    { $lookup: { from: District.collection.name, localField: "allDistrictIds", foreignField: "_id", as: "dl" } },
    // A district user's state is the state of their first district.
    { $addFields: { stateRef: { $ifNull: ["$stateId", { $arrayElemAt: ["$dl.stateId", 0] }] } } },
    { $lookup: { from: State.collection.name, localField: "stateRef", foreignField: "_id", as: "st" } },
  ];
}

type RawRow = {
  u: { _id: Types.ObjectId; firstName?: string; lastName?: string; displayName?: string; login?: string; email?: string; phoneNumber?: string; isActive?: boolean };
  type: UserType;
  m: { uniqueId?: string }[];
  r?: { role?: string; roleName?: string };
  dl: { _id: Types.ObjectId; districtName?: string }[];
  st: { stateName?: string }[];
};

function toRow(raw: RawRow): UserRow {
  const firstName = raw.u.firstName ?? "";
  const lastName = raw.u.lastName ?? "";
  return {
    id: String(raw.u._id),
    firstName,
    lastName,
    // Website customers often have no first or last name: fall back to their display name or user name.
    name: `${firstName} ${lastName}`.trim() || raw.u.displayName || raw.u.login || "",
    email: raw.u.email ?? "",
    phoneNumber: raw.u.phoneNumber ?? "",
    role: raw.r?.role ?? "",
    roleName: raw.r?.roleName ?? "",
    isActive: raw.u.isActive !== false,
    stateName: raw.st[0]?.stateName ?? "",
    districts: raw.dl.map((d) => ({ id: String(d._id), name: d.districtName ?? "" })).sort((a, b) => a.name.localeCompare(b.name)),
    type: raw.type,
    membershipNumber: raw.m[0]?.uniqueId ?? "",
  };
}

function sortStage(query: ListQuery): PipelineStage.Sort {
  const field = typeof query.sortBy === "string" && SORT_FIELDS[query.sortBy] ? SORT_FIELDS[query.sortBy] : SORT_FIELDS.name;
  const order = query.sortOrder === "desc" ? -1 : 1;
  return { $sort: { [field]: order, _id: 1 } };
}

async function queryRows(viewer: StaffViewer, query: ListQuery, skip: number, limit: number) {
  const districtId = query.districtId ? objectId(query.districtId, "district") : null;
  const scope = await scopeMatch(viewer, districtId);
  const type = USER_TYPES.find((t) => t === query.type) ?? null;
  const [result] = await UserRole.aggregate<{ items: RawRow[]; total: { n: number }[] }>([
    ...rowsPipeline(viewer, scope, searchMatch(query), type),
    sortStage(query),
    { $facet: { items: [{ $skip: skip }, { $limit: limit }], total: [{ $count: "n" }] } },
  ]);
  return { items: (result?.items ?? []).map(toRow), total: result?.total[0]?.n ?? 0 };
}

function exportRecord(row: UserRow): string[] {
  return [
    row.firstName || "N/A", row.lastName || "N/A", row.email || "N/A", row.roleName || "N/A", row.phoneNumber || "N/A",
    row.isActive ? "Active" : "Inactive", row.stateName || "N/A", row.districts.map((d) => d.name).join(", ") || "No Data",
  ];
}

async function toXlsx(rows: string[][]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Users");
  sheet.columns = EXPORT_COLUMNS.map((header, i) => ({ header, key: String(i), width: [15, 15, 30, 18, 15, 10, 15, 50][i] }));
  sheet.getRow(1).font = { bold: true };
  // Cells are written as text (never formulas), so a name like "=SUM(..)" stays harmless.
  rows.forEach((r) => sheet.addRow(r));
  return Buffer.from(await workbook.xlsx.writeBuffer());
}

function toPdf(rows: string[][], title: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 30 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const left = doc.page.margins.left;
    const bottom = doc.page.height - doc.page.margins.bottom;
    const pad = 4;
    const drawRow = (cells: string[], y: number, isHeader: boolean) => {
      doc.font(isHeader ? "Helvetica-Bold" : "Helvetica").fontSize(8);
      const height = Math.max(...cells.map((c, i) => doc.heightOfString(c, { width: PDF_WIDTHS[i] - pad * 2 }))) + pad * 2;
      let x = left;
      if (isHeader) doc.rect(left, y, PDF_WIDTHS.reduce((a, b) => a + b, 0), height).fill("#eeeeee").fillColor("#000000");
      cells.forEach((c, i) => {
        doc.rect(x, y, PDF_WIDTHS[i], height).lineWidth(0.5).stroke("#bbbbbb");
        doc.fillColor("#000000").text(c, x + pad, y + pad, { width: PDF_WIDTHS[i] - pad * 2 });
        x += PDF_WIDTHS[i];
      });
      return height;
    };

    doc.font("Helvetica-Bold").fontSize(14).text(title, left, 30);
    doc.font("Helvetica").fontSize(9).text(`Generated on ${new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}`);
    let y = doc.y + 8;
    y += drawRow(EXPORT_COLUMNS, y, true);
    for (const r of rows) {
      doc.font("Helvetica").fontSize(8);
      const need = Math.max(...r.map((c, i) => doc.heightOfString(c, { width: PDF_WIDTHS[i] - pad * 2 }))) + pad * 2;
      if (y + need > bottom) {
        doc.addPage();
        y = doc.page.margins.top;
        y += drawRow(EXPORT_COLUMNS, y, true);
      }
      y += drawRow(r, y, false);
    }
    doc.end();
  });
}

/** Staff users of the old portal: the users list, its exports and creating a state or district user. */
export class UserService {
  /** What the list filter and the create form may offer this viewer: roles, states, districts, permissions. */
  static async options(viewer: StaffViewer): Promise<UserOptions> {
    await dbConnect();
    const creatable = CREATABLE_ROLES[viewer.role];
    const [roles, districts, states] = await Promise.all([
      Role.find({ tenantId: viewer.tenantId, role: { $in: creatable } }).sort({ roleName: 1 }).lean(),
      scopeDistricts(viewer),
      isDistrictRole(viewer.role)
        ? []
        : State.find({ tenantId: viewer.tenantId, isActive: true, ...(isStateRole(viewer.role) ? { _id: viewer.stateId ? oid(viewer.stateId) : null } : {}) }).sort({ stateName: 1 }).lean(),
    ]);
    const roleOption = (r: { _id: unknown; role?: string; roleName?: string }) => ({ id: String(r._id), role: r.role ?? "", roleName: r.roleName ?? "" });
    const canCreate = viewer.access.includes(CONSTANT.CREATE_ACCESS);
    return {
      role: viewer.role,
      canCreate,
      grantable: viewer.role === SUPER_ADMIN_ROLE ? OPTIONAL_ACCESS : OPTIONAL_ACCESS.filter((a) => viewer.access.includes(a)),
      lockedStateId: isStateRole(viewer.role) ? viewer.stateId : null,
      roles: {
        state: canCreate ? roles.filter((r) => isStateRole(r.role ?? "")).map(roleOption) : [],
        district: canCreate ? roles.filter((r) => isDistrictRole(r.role ?? "")).map(roleOption) : [],
      },
      states: states.map((s) => ({ id: String(s._id), name: s.stateName })),
      districts: districts.map((d) => ({ id: String(d._id), name: d.districtName, stateId: d.stateId ? String(d.stateId) : null })),
    };
  }

  /** One page of the users the viewer may see, with the name / email / phone search and district filter. */
  static async list(viewer: StaffViewer, query: ListQuery) {
    await dbConnect();
    const pageSize = PAGE_SIZES.includes(Number(query.pageSize)) ? Number(query.pageSize) : PAGE_SIZES[1];
    const page = Math.max(1, Math.min(10_000, Math.floor(Number(query.page)) || 1));
    const { items, total } = await queryRows(viewer, query, (page - 1) * pageSize, pageSize);
    return { items, total, page, pageSize };
  }

  /** The same users (same filters and order) as an Excel or PDF file; at most 5000 rows. */
  static async exportFile(viewer: StaffViewer, query: ListQuery, format: unknown): Promise<ExportFile> {
    await dbConnect();
    if (format !== "xlsx" && format !== "pdf") throw new ApiError("Choose Excel (xlsx) or PDF.", 400);
    const { items } = await queryRows(viewer, query, 0, EXPORT_LIMIT);
    const rows = items.map(exportRecord);
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "xlsx") {
      return { filename: `users_${stamp}.xlsx`, contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", body: await toXlsx(rows) };
    }
    return { filename: `users_${stamp}.pdf`, contentType: "application/pdf", body: await toPdf(rows, "Users List") };
  }

  /** Creates a state or district staff user with the old portal's role, state and district rules. */
  static async create(viewer: StaffViewer, body: Record<string, unknown>): Promise<UserRow> {
    await dbConnect();
    if (!viewer.access.includes(CONSTANT.CREATE_ACCESS)) throw new ApiError(CONSTANT.NOT_AUTHORIZE, 403);
    const kind = body.kind;
    if (kind !== "state" && kind !== "district") throw new ApiError("Choose whether this is a state or a district user.", 400);

    const firstName = text(body.firstName, "first name", 50);
    const lastName = text(body.lastName, "last name", 50);
    const email = text(body.email, "email address", 254).toLowerCase();
    if (!validator.isEmail(email)) throw new ApiError("Enter a valid email address, like name@example.com.", 400);
    const phoneNumber = text(body.phoneNumber, "phone number", 10);
    if (!PHONE.test(phoneNumber)) throw new ApiError("Enter a 10-digit phone number.", 400);
    if (typeof body.password !== "string" || !STRONG_PASSWORD.test(body.password)) {
      throw new ApiError("Use a password of at least 6 characters with an upper-case letter, a lower-case letter, a number and a symbol.", 400);
    }
    const roleId = objectId(body.roleId, "role");
    const districtIds = idList(body.districtIds, "district");
    if (districtIds.length === 0) throw new ApiError("Choose at least one district.", 400);
    const requested = body.access === undefined ? [] : Array.isArray(body.access) && body.access.length <= 10 ? body.access : null;
    if (!requested || requested.some((a) => typeof a !== "string" || ![...OPTIONAL_ACCESS, ...BASE_ACCESS].includes(a))) {
      throw new ApiError("Choose permissions from the list.", 400);
    }

    const role = await Role.findOne({ _id: oid(roleId), tenantId: viewer.tenantId }).lean<{ _id: Types.ObjectId; role?: string }>();
    if (!role) throw new ApiError("That role was not found.", 404);
    const roleCode = role.role ?? "";
    const kindRoles = kind === "state" ? STATE_ROLES : DISTRICT_ROLES;
    if (!kindRoles.includes(roleCode)) throw new ApiError(`Choose a ${kind} role for a ${kind} user.`, 400);
    if (!CREATABLE_ROLES[viewer.role].includes(roleCode)) throw new ApiError("You can't create a user with that role.", 403);

    let stateId: string | null = null;
    if (kind === "state") {
      stateId = objectId(body.stateId, "state");
      if (isStateRole(viewer.role) && viewer.stateId !== stateId) throw new ApiError("You can only add users to your own state.", 403);
      const state = await State.exists({ _id: oid(stateId), tenantId: viewer.tenantId, isActive: true });
      if (!state) throw new ApiError("That state was not found.", 404);
    }

    const districts = await District.find({ _id: { $in: districtIds.map(oid) }, tenantId: viewer.tenantId, isActive: true }).lean();
    if (districts.length !== districtIds.length) throw new ApiError("One or more of the chosen districts was not found. Reload the page and choose again.", 404);
    const allowed = new Set((await scopeDistricts(viewer)).map((d) => String(d._id)));
    if (districtIds.some((id) => !allowed.has(id))) throw new ApiError("You can only assign districts you look after.", 403);
    if (stateId && districts.some((d) => String(d.stateId) !== stateId)) throw new ApiError("Choose districts of the selected state.", 400);

    const extras = requested.filter((a): a is string => OPTIONAL_ACCESS.includes(a as string));
    if (viewer.role !== SUPER_ADMIN_ROLE && extras.some((a) => !viewer.access.includes(a))) {
      throw new ApiError("You can't give a permission you don't have yourself.", 403);
    }
    const access = [...BASE_ACCESS, ...OPTIONAL_ACCESS.filter((a) => extras.includes(a))];

    if (await User.exists({ email }).collation({ locale: "en", strength: 2 })) {
      throw new ApiError("A user with this email address already exists. Use another email address.", 409);
    }

    const now = new Date();
    const creator = oid(viewer.userId);
    let user;
    try {
      user = await User.create({ firstName, lastName, email, phoneNumber, password: body.password, tenantId: viewer.tenantId, isActive: true, createdAt: now, updatedAt: now, createdBy: creator, updatedBy: creator });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ApiError("A user with this email address already exists. Use another email address.", 409);
      throw error;
    }
    try {
      const userRole = await UserRole.create({
        userId: user._id, roleId: role._id, ...(stateId ? { stateId: oid(stateId) } : {}), districtIds: districtIds.map(oid),
        access, isActive: true, createdAt: now, updatedAt: now, createdBy: creator, updatedBy: creator,
      });
      await User.updateOne({ _id: user._id }, { $set: { userRoleId: userRole._id } });
    } catch (error) {
      // Never leave a user who cannot sign in (no role) behind.
      await User.deleteOne({ _id: user._id });
      throw error;
    }

    const [created] = await UserRole.aggregate<RawRow>([...rowsPipeline(viewer, { userId: user._id }, {}, null)]);
    return toRow(created);
  }
}
