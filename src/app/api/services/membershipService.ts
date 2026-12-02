import type { Types } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import District from "../models/District";
import Membership, { type IMembership } from "../models/Membership";
import CONSTANT from "../utils/const";

/** The website's members join the one TNSF tenant (the old portal's form sent the same id). */
const TENANT_ID = CONSTANT.TENANT_DATA.tenantId;

type Choice = { value: string; label: string };

// Values are the ones the old portal stored, so its records and the dashboard read the same way.
const OCCUPATIONS: Choice[] = [
  { value: "arasuvelai", label: "அரசு வேலை" },
  { value: "thaniyarpani", label: "தனியார் பணி" },
  { value: "arasupalli aasiriyar", label: "அரசுப் பள்ளி ஆசிரியர்" },
  { value: "thaniyarpalli aasiriyar", label: "தனியார் பள்ளி ஆசிரியர்" },
  { value: "arasukaloori aasiriyar", label: "அரசு கல்லூரி ஆசிரியர்" },
  { value: "thaniyarkaloori aasiriyar", label: "தனியார் கல்லூரி ஆசிரியர்" },
  { value: "kalai ariviyal kaloori maanavar", label: "கலை அறிவியல் கல்லூரி மாணவர்" },
  { value: "poriyiyal maanavar", label: "பொறியியல் மாணவர்" },
  { value: "aaivu maanavar", label: "ஆய்வு மாணவர்" },
  { value: "maruthuva maanavar", label: "மருத்துவ மாணவர்" },
  { value: "satta kaloori maanavar", label: "சட்டக் கல்லூரி மாணவர்" },
  { value: "palli maanavar", label: "பள்ளி மாணவர்" },
  { value: "suyathozhil", label: "சுய தொழில்" },
];
const INTERESTS: Choice[] = [
  { value: "ooviyam", label: "ஓவியம்" },
  { value: "katturai", label: "கட்டுரை" },
  { value: "eliya parisodhanaigal", label: "எளிய பரிசோதனைகள்" },
  { value: "kavidhai", label: "கவிதை" },
  { value: "thunukugal", label: "துணுக்குகள்" },
  { value: "kadhaigal", label: "கதைகள்" },
  { value: "pugaipadangal", label: "புகைப்படங்கள்" },
  { value: "puthagangal vasithal", label: "புத்தகங்கள் வாசித்தல்" },
  { value: "uraiyatrudhal", label: "உரையாற்றுதல்" },
  { value: "naadaka kalaignar", label: "நாடகக் கலைஞர்" },
  { value: "karutharangugal", label: "கருத்தரங்குகள்" },
  { value: "payirchi pattaraigal", label: "பயிற்சி பட்டறைகள்" },
];
const PARTICIPATIONS: Choice[] = [
  { value: "thulir vinadi vina", label: "துளிர் வினாடி வினா" },
  { value: "dhesiya kulanthaigal ariviyal maanadu", label: "தேசிய குழந்தைகள் அறிவியல் மாநாடு" },
  { value: "thulir kulandhaigal ariviyal thiruvizha", label: "துளிர் குழந்தைகள் அறிவியல் திருவிழா" },
  { value: "thulir thiranaridhal thervu", label: "துளிர் திறனறிதல் தேர்வு" },
  { value: "karutharangugal, payirchigal, vaasipu mugaamgal", label: "கருத்தரங்குகள், பயிற்சிகள், வாசிப்பு முகாம்கள்" },
  { value: "ithuvarai nigalvugalil pangerkavillai", label: "இது வரை நிகழ்வுகளில் பங்கேற்கவில்லை" },
];

const MOBILE_RE = /^(\d{10}|044 \d{8})$/;
// Letters of any script (Tamil names too), spaces, dots and apostrophes; no digits.
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .']*$/u;
const DUPLICATE_MOBILE = "A membership is already registered with this mobile number. Please use another number, or contact TNSF if it is yours.";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const isBlank = (v: unknown) => v === undefined || v === null || v === "";
const oneOf = (v: unknown, list: Choice[]) => list.find((c) => c.value === v)?.value ?? "";

/** The details a member fills in, cleaned and checked. */
type MembershipInput = {
  mobileNumber: string; name: string; district: string; city: string; age: number; guardianName: string;
  occupation: string; workLocation: string; residentialAddress: string; state: string; pinCode: string;
  interestedArea: string; participation: string;
};

/** What the member sees of their membership. */
type MyMembership = MembershipInput & { id: string; uniqueId: string; isActive: boolean; paymentStatus: string; canEdit: boolean; createdAt: string };

function lettersOnly(v: unknown, label: string, max = 120): string {
  const s = text(v, max);
  if (!s) throw new ApiError(`Please enter your ${label}.`, 400);
  if (!NAME_RE.test(s)) throw new ApiError(`Please enter your ${label} using letters only (no numbers).`, 400);
  return s;
}

function required(v: unknown, label: string, max: number): string {
  const s = text(v, max);
  if (!s) throw new ApiError(`Please enter your ${label}.`, 400);
  return s;
}

const toMine = (m: IMembership): MyMembership => ({
  id: String(m._id),
  uniqueId: m.uniqueId ?? "",
  mobileNumber: m.mobileNumber ?? "",
  name: m.name ?? "",
  district: m.district ?? "",
  city: m.city ?? "",
  age: Number(m.age) || 0,
  guardianName: m.guardianName ?? "",
  occupation: m.occupation ?? "",
  workLocation: m.workLocation ?? "",
  residentialAddress: m.residentialAddress ?? "",
  state: m.state ?? "",
  pinCode: m.pinCode ?? "",
  interestedArea: m.interestedArea ?? "",
  participation: m.participation ?? "",
  isActive: !!m.isActive,
  paymentStatus: m.paymentStatus || "Pending",
  // Once TNSF has activated a membership its details are fixed; until then the member may correct them.
  canEdit: !m.isActive,
  createdAt: (m.createdAt ?? new Date()).toISOString(),
});

const isDuplicateKey = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: number }).code === 11000;

/** TNSF membership for website customers: the form's choices, the customer's own membership, and saving it. */
export class MembershipService {
  /** Everything the form offers: active districts and the fixed choices. Public: the register form shows it signed out. */
  static async options() {
    await dbConnect();
    const districts = await District.find({ tenantId: TENANT_ID, isActive: true }).select("districtName").sort({ districtName: 1 }).collation({ locale: "en", strength: 2 }).lean();
    return { districts: districts.map((d) => d.districtName), occupations: OCCUPATIONS, interests: INTERESTS, participations: PARTICIPATIONS };
  }

  /**
   * Cleans and checks the form. The member must say they are willing to join and accept the terms. `userId` is the
   * customer saving it (null while registering), so their own membership's mobile number does not count as taken.
   */
  static async clean(raw: unknown, userId: Types.ObjectId | null): Promise<MembershipInput> {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ApiError("Please fill in the membership details.", 400);
    const input = raw as Record<string, unknown>;
    const mobileNumber = text(input.mobileNumber, 20);
    if (!MOBILE_RE.test(mobileNumber)) throw new ApiError("Please enter a 10-digit mobile number (or a landline as 044 XXXXXXXX).", 400);
    const name = lettersOnly(input.name, "name");
    const city = lettersOnly(input.city, "village, town or city");
    const state = lettersOnly(input.state, "state", 60);
    const guardianName = text(input.guardianName, 120);
    if (guardianName && !NAME_RE.test(guardianName)) throw new ApiError("Please enter the father / mother / guardian name using letters only.", 400);
    const age = Number(input.age);
    if (!Number.isInteger(age) || age < 1 || age > 100) throw new ApiError("Please enter your age as a number between 1 and 100.", 400);
    const occupation = oneOf(input.occupation, OCCUPATIONS);
    if (!occupation) throw new ApiError("Please choose your occupation.", 400);
    const pinCode = text(input.pinCode, 10);
    if (!/^\d{6}$/.test(pinCode)) throw new ApiError("Please enter a 6-digit PIN code.", 400);
    const interestedArea = isBlank(input.interestedArea) ? "" : oneOf(input.interestedArea, INTERESTS);
    if (!isBlank(input.interestedArea) && !interestedArea) throw new ApiError("Please choose an area of interest from the list.", 400);
    const participation = isBlank(input.participation) ? "" : oneOf(input.participation, PARTICIPATIONS);
    if (!isBlank(input.participation) && !participation) throw new ApiError("Please choose a TNSF event from the list.", 400);
    if (input.willingToJoin !== true) throw new ApiError("Please tick “Willing to join as a TNSF member”.", 400);
    if (input.acceptTerms !== true) throw new ApiError("Please accept the terms and conditions to continue.", 400);

    const workLocation = required(input.workLocation, "work location (or college / school)", 200);
    const residentialAddress = required(input.residentialAddress, "residential address", 500);
    const districtName = text(input.district, 120);
    await dbConnect();
    // Compared as plain strings: the district must be one of the tenant's active districts.
    const district = districtName ? await District.findOne({ tenantId: TENANT_ID, isActive: true, districtName }).select("districtName").lean() : null;
    if (!district) throw new ApiError("Please choose your district from the list.", 400);
    if (await Membership.exists({ mobileNumber, ...(userId ? { userId: { $ne: userId } } : {}) })) throw new ApiError(DUPLICATE_MOBILE, 409);

    return { mobileNumber, name, district: district.districtName, city, age, guardianName, occupation, workLocation, residentialAddress, state, pinCode, interestedArea, participation };
  }

  /** The signed-in customer's membership, or null. */
  static async mine(userId: Types.ObjectId): Promise<MyMembership | null> {
    await dbConnect();
    const m = await Membership.findOne({ userId }).lean();
    return m ? toMine(m) : null;
  }

  /** Creates the customer's membership from already-cleaned details, numbered per district as the old portal did. */
  static async create(userId: Types.ObjectId, data: MembershipInput): Promise<MyMembership> {
    await dbConnect();
    const district = await District.findOne({ tenantId: TENANT_ID, isActive: true, districtName: data.district }).select("districtName districtCode").lean();
    const code = district?.districtCode ?? "";
    const last = await Membership.findOne({ tenantId: TENANT_ID, district: data.district, uniqueId: { $exists: true, $ne: "" } }).sort({ _id: -1 }).select("uniqueId").lean();
    const lastNumber = Number((last?.uniqueId ?? "").slice(code.length));
    const uniqueId = `${code}${String(Number.isInteger(lastNumber) ? lastNumber + 1 : 1).padStart(4, "0")}`;
    const now = new Date();
    try {
      const m = await Membership.create({
        ...data, tenantId: TENANT_ID, uniqueId, userId, willingToJoin: "Yes", termsAcceptedAt: now,
        status: "NEW", isActive: false, paymentStatus: "Pending", createdAt: now, updatedAt: now,
      });
      return toMine(m.toObject());
    } catch (e) {
      if (isDuplicateKey(e)) throw new ApiError(DUPLICATE_MOBILE, 409);
      throw e;
    }
  }

  /** My account → Membership: creates the customer's membership, or updates it while TNSF has not activated it yet. */
  static async save(userId: Types.ObjectId, raw: unknown): Promise<{ membership: MyMembership; created: boolean }> {
    await dbConnect();
    const current = await Membership.findOne({ userId }).select("isActive district").lean();
    if (current?.isActive) throw new ApiError("Your membership is active, so its details can no longer be changed here. Please contact TNSF to correct them.", 409);
    const data = await this.clean(raw, userId);
    if (!current) return { membership: await this.create(userId, data), created: true };
    try {
      const m = await Membership.findOneAndUpdate({ _id: current._id }, { $set: { ...data, willingToJoin: "Yes", termsAcceptedAt: new Date(), updatedAt: new Date() } }, { new: true }).lean();
      return { membership: toMine(m!), created: false };
    } catch (e) {
      if (isDuplicateKey(e)) throw new ApiError(DUPLICATE_MOBILE, 409);
      throw e;
    }
  }
}
