import { isValidObjectId, Types } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import type { StaffViewer } from "../middleware/staffAccess";
import District from "../models/District";
import State from "../models/State";
import CONSTANT from "../utils/const";
import { escapeRegex } from "../utils/helpers";

type StateOption = { id: string; name: string; code: string };
type DistrictRow = {
  id: string; districtCode: string; districtName: string; stateId: string | null; stateName: string; stateCode: string;
  isActive: boolean; createdAt: string | null;
};
type ListQuery = { page?: unknown; pageSize?: unknown; search?: unknown; sortBy?: unknown; sortOrder?: unknown };
type RawDistrict = {
  _id: Types.ObjectId; districtCode?: string; districtName?: string; stateId?: Types.ObjectId; isActive?: boolean; createdAt?: Date;
  state: { stateName?: string; stateCode?: string }[];
};

// Districts are only ever added to Tamil Nadu: the state is fixed, read from the state collection by its code.
const HOME_STATE_CODE = "TN";
const PAGE_SIZES = [5, 10, 25, 50];
const MAX_SEARCH = 50;
const MAX_NAME = 50;
const SORT_FIELDS: Record<string, string> = { districtCode: "districtCode", districtName: "districtName", createdAt: "createdAt" };
// The old portal's rules: 3 or 4 capital letters for the code, letters and spaces for the name.
const DISTRICT_CODE = /^[A-Z]{3,4}$/;
const DISTRICT_NAME = /^[A-Za-z ]+$/;
const CASE_INSENSITIVE = { locale: "en", strength: 2 };

const oid = (id: string) => new Types.ObjectId(id);
const isStateStaff = (role: string) => role === CONSTANT.STATE_ADMIN_ROLE || role === CONSTANT.STATE_MEMBER_ROLE;
const isDistrictStaff = (role: string) => role === CONSTANT.DISTRICT_ADMIN_ROLE || role === CONSTANT.DISTRICT_MEMBER_ROLE;
/** "north  chennai" → "North Chennai", as the old portal stored names. */
const titleCase = (s: string) => s.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");

/** The state the viewer works in: their own (state staff), their first district's (district staff), none (super admin). */
async function viewerStateId(viewer: StaffViewer): Promise<string | null> {
  if (isStateStaff(viewer.role)) return viewer.stateId;
  if (!isDistrictStaff(viewer.role)) return null;
  const first = viewer.districtIds.find(isValidObjectId);
  if (!first) return null;
  const district = await District.findOne({ _id: oid(first), tenantId: viewer.tenantId }, { stateId: 1 }).lean();
  return district?.stateId ? String(district.stateId) : null;
}

/** Tamil Nadu in the viewer's tenant, or null when it has not been set up yet. */
async function homeState(tenantId: string): Promise<StateOption | null> {
  const state = await State.findOne({ tenantId, isActive: true, stateCode: HOME_STATE_CODE }).collation(CASE_INSENSITIVE).lean();
  return state ? { id: String(state._id), name: state.stateName, code: state.stateCode ?? HOME_STATE_CODE } : null;
}

function toRow(raw: RawDistrict): DistrictRow {
  return {
    id: String(raw._id),
    districtCode: raw.districtCode ?? "",
    districtName: raw.districtName ?? "",
    stateId: raw.stateId ? String(raw.stateId) : null,
    stateName: raw.state[0]?.stateName ?? "",
    stateCode: raw.state[0]?.stateCode ?? "",
    isActive: raw.isActive !== false,
    createdAt: raw.createdAt ? raw.createdAt.toISOString() : null,
  };
}

function requiredText(value: unknown, label: string): string {
  if (value !== undefined && value !== null && typeof value !== "string") throw new ApiError(`The ${label} must be text.`, 400);
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new ApiError(`Enter the ${label}.`, 400);
  return trimmed;
}

/** The old portal's districts: the District List and adding a district (always to Tamil Nadu). */
export class DistrictService {
  /** What the create form may offer: whether the viewer may add districts, and the state list (only Tamil Nadu). */
  static async options(viewer: StaffViewer): Promise<{ canCreate: boolean; states: StateOption[] }> {
    await dbConnect();
    const state = await homeState(viewer.tenantId);
    return { canCreate: viewer.access.includes(CONSTANT.CREATE_ACCESS), states: state ? [state] : [] };
  }

  /**
   * One page of the districts the viewer looks after (super admin: the tenant; state and district staff: their state),
   * active and inactive, searched by the start of the code or name.
   */
  static async list(viewer: StaffViewer, query: ListQuery) {
    await dbConnect();
    const pageSize = PAGE_SIZES.includes(Number(query.pageSize)) ? Number(query.pageSize) : PAGE_SIZES[0];
    const page = Math.max(1, Math.min(10_000, Math.floor(Number(query.page)) || 1));

    const match: Record<string, unknown> = { tenantId: viewer.tenantId };
    if (viewer.role !== CONSTANT.SUPER_ADMIN_ROLE) {
      const stateId = await viewerStateId(viewer);
      // Staff without a state see nothing (`stateId: null` would also match districts that have no state).
      if (stateId && isValidObjectId(stateId)) match.stateId = oid(stateId);
      else match._id = null;
    }
    const search = typeof query.search === "string" ? query.search.trim().slice(0, MAX_SEARCH) : "";
    if (search) {
      const startsWith = { $regex: `^${escapeRegex(search)}`, $options: "i" };
      match.$or = [{ districtCode: startsWith }, { districtName: startsWith }];
    }
    const sortField = typeof query.sortBy === "string" && SORT_FIELDS[query.sortBy] ? SORT_FIELDS[query.sortBy] : SORT_FIELDS.districtName;
    const sortOrder = query.sortOrder === "desc" ? -1 : 1;

    const [result] = await District.aggregate<{ items: RawDistrict[]; total: { n: number }[] }>([
      { $match: match },
      { $sort: { [sortField]: sortOrder, _id: 1 } },
      {
        $facet: {
          items: [
            { $skip: (page - 1) * pageSize },
            { $limit: pageSize },
            { $lookup: { from: State.collection.name, localField: "stateId", foreignField: "_id", as: "state" } },
          ],
          total: [{ $count: "n" }],
        },
      },
    ]).collation(CASE_INSENSITIVE);
    return { items: (result?.items ?? []).map(toRow), total: result?.total[0]?.n ?? 0, page, pageSize };
  }

  /** Adds a district to Tamil Nadu: code unique in the tenant, name unique among its active districts. */
  static async create(viewer: StaffViewer, body: Record<string, unknown>): Promise<DistrictRow> {
    await dbConnect();
    if (!viewer.access.includes(CONSTANT.CREATE_ACCESS)) throw new ApiError(CONSTANT.NOT_AUTHORIZE, 403);

    const districtCode = requiredText(body.districtCode, "district code");
    if (!DISTRICT_CODE.test(districtCode)) throw new ApiError("Use 3 or 4 capital letters for the district code, like CHN.", 400);
    const rawName = requiredText(body.districtName, "district name");
    if (rawName.length > MAX_NAME) throw new ApiError(`The district name can be at most ${MAX_NAME} characters.`, 400);
    if (!DISTRICT_NAME.test(rawName)) throw new ApiError("Use only letters and spaces in the district name.", 400);
    const districtName = titleCase(rawName);

    const state = await homeState(viewer.tenantId);
    if (!state) throw new ApiError("Tamil Nadu (TN) is not in the state list yet. Ask an administrator to add it, then try again.", 404);
    if (viewer.role !== CONSTANT.SUPER_ADMIN_ROLE && (await viewerStateId(viewer)) !== state.id) {
      throw new ApiError("You can only add districts to your own state.", 403);
    }

    if (await District.exists({ tenantId: viewer.tenantId, districtCode }).collation(CASE_INSENSITIVE)) {
      throw new ApiError("A district with this code already exists. Use another code.", 409);
    }
    const nameTaken = () => new ApiError("A district with this name already exists. Use another name.", 409);
    if (await District.exists({ tenantId: viewer.tenantId, districtName, isActive: true }).collation(CASE_INSENSITIVE)) throw nameTaken();

    const now = new Date();
    const creator = isValidObjectId(viewer.userId) ? oid(viewer.userId) : undefined;
    let district;
    try {
      district = await District.create({
        tenantId: viewer.tenantId, districtCode, districtName, stateId: oid(state.id), isActive: true,
        createdAt: now, updatedAt: now, createdBy: creator, updatedBy: creator,
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw nameTaken();
      throw error;
    }
    return toRow({ ...district.toObject(), state: [{ stateName: state.name, stateCode: state.code }] });
  }
}
