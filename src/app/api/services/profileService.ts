import { Types } from "mongoose";
import dbConnect from "@/lib/mongoose";
import { ApiError } from "../middleware/errorHandler";
import type { StaffViewer } from "../middleware/staffAccess";
import District from "../models/District";
import ProfileImage from "../models/ProfileImage";
import Role from "../models/Role";
import State from "../models/State";
import User from "../models/User";
import UserRole from "../models/UserRole";
import CONSTANT from "../utils/const";

type Profile = {
  firstName: string; lastName: string; email: string; roleName: string; gender: string; dateOfBirth: string | null;
  phoneNumber: string; contactNumber: string; stateName: string; districts: { id: string; name: string }[];
  pictureVersion: string | null;
};
type Picture = { contentType: string; body: Buffer };

const GENDERS = [CONSTANT.MALE, CONSTANT.FEMALE, CONSTANT.TRANSGENDER];
const MAX_NAME = 50;
const PHONE = /^\d{10}$/;
// Landline or mobile, as the old portal allowed.
const CONTACT = /^\d{8,12}$/;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MIN_AGE = 18;
const PICTURE_MAX = 2 * 1024 * 1024;
// Pictures are accepted and served by their file signature, never by the name or the type the browser sent.
const PICTURE_TYPES: { type: string; matches: (b: Buffer) => boolean }[] = [
  { type: "image/jpeg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", matches: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/gif", matches: (b) => b.subarray(0, 4).toString("latin1") === "GIF8" },
  { type: "image/webp", matches: (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" },
];
// Same rule as the user model (and the old portal): 6+ characters with upper, lower, digit and symbol.
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}[\]:";'<>?,./]).{6,128}$/;

const oid = (id: string) => new Types.ObjectId(id);
const pictureType = (buffer: Buffer) => PICTURE_TYPES.find((t) => t.matches(buffer))?.type ?? null;

function text(value: unknown, label: string, max: number, required: boolean): string {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new ApiError(`The ${label} must be text.`, 400);
  const trimmed = value.trim();
  if (required && !trimmed) throw new ApiError(`Enter your ${label}.`, 400);
  if (trimmed.length > max) throw new ApiError(`Your ${label} can be at most ${max} characters.`, 400);
  return trimmed;
}

/** A YYYY-MM-DD birth date for someone at least 18 years old (the user model's rule), stored as UTC midnight. */
function birthDate(value: unknown): Date {
  if (typeof value !== "string" || !DATE_ONLY.test(value)) throw new ApiError("Choose your date of birth.", 400);
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new ApiError("Choose a valid date of birth.", 400);
  const latest = new Date();
  latest.setUTCFullYear(latest.getUTCFullYear() - MIN_AGE);
  if (date > latest) throw new ApiError(`You must be at least ${MIN_AGE} years old. Check your date of birth.`, 400);
  if (date.getUTCFullYear() < 1900) throw new ApiError("Choose a date of birth after 1900.", 400);
  return date;
}

async function loadUser(viewer: StaffViewer) {
  const user = await User.findOne({ _id: oid(viewer.userId), isCustomer: { $ne: true } }).lean<Record<string, unknown> & { _id: Types.ObjectId }>();
  if (!user) throw new ApiError("Your account could not be found. Sign in again.", 404);
  return user;
}

/** The signed-in staff member's own profile (the old portal's Profile page): details, picture and password. */
export class ProfileService {
  /** Name, contact details, role, state and districts, and whether a picture is set (its version, for caching). */
  static async get(viewer: StaffViewer): Promise<Profile> {
    await dbConnect();
    const user = await loadUser(viewer);
    const userRole = await UserRole.findOne({ userId: user._id, isActive: true }).lean<{ roleId?: Types.ObjectId; stateId?: Types.ObjectId; districtId?: Types.ObjectId; districtIds?: Types.ObjectId[] }>();
    const districtIds = [...(userRole?.districtIds ?? []), ...(userRole?.districtId ? [userRole.districtId] : [])];
    const [role, districts, picture] = await Promise.all([
      userRole?.roleId ? Role.findById(userRole.roleId, { roleName: 1 }).lean<{ roleName?: string }>() : null,
      districtIds.length ? District.find({ _id: { $in: districtIds } }, { districtName: 1, stateId: 1 }).sort({ districtName: 1 }).lean() : [],
      ProfileImage.findOne({ userId: user._id }, { updatedAt: 1, createdAt: 1 }).lean(),
    ]);
    // A district user's state is the state of their first district, as in the users list.
    const stateId = userRole?.stateId ?? districts[0]?.stateId;
    const state = stateId ? await State.findById(stateId, { stateName: 1 }).lean() : null;
    const dob = user.dateOfBirth instanceof Date ? user.dateOfBirth.toISOString().slice(0, 10) : null;
    const pictureAt = picture?.updatedAt ?? picture?.createdAt;
    return {
      firstName: String(user.firstName ?? ""),
      lastName: String(user.lastName ?? ""),
      email: String(user.email ?? ""),
      roleName: role?.roleName ?? "",
      gender: String(user.gender ?? ""),
      dateOfBirth: dob,
      phoneNumber: String(user.phoneNumber ?? ""),
      contactNumber: String(user.contactNumber ?? ""),
      stateName: state?.stateName ?? "",
      districts: districts.map((d) => ({ id: String(d._id), name: d.districtName })),
      pictureVersion: picture ? String(pictureAt ? new Date(pictureAt).getTime() : 0) : null,
    };
  }

  /** Saves the editable details; e-mail, role, state and districts are not changed here. */
  static async update(viewer: StaffViewer, body: Record<string, unknown>): Promise<Profile> {
    await dbConnect();
    const firstName = text(body.firstName, "first name", MAX_NAME, true);
    const lastName = text(body.lastName, "last name", MAX_NAME, true);
    const gender = text(body.gender, "gender", 20, true);
    if (!GENDERS.includes(gender)) throw new ApiError(`Choose your gender: ${GENDERS.join(", ")}.`, 400);
    const dateOfBirth = birthDate(body.dateOfBirth);
    const phoneNumber = text(body.phoneNumber, "phone number", 10, true);
    if (!PHONE.test(phoneNumber)) throw new ApiError("Enter a 10-digit phone number.", 400);
    const contactNumber = text(body.contactNumber, "contact number", 12, false);
    if (contactNumber && !CONTACT.test(contactNumber)) throw new ApiError("Enter a contact number of 8 to 12 digits, or leave it empty.", 400);

    const user = await loadUser(viewer);
    await User.updateOne(
      { _id: user._id },
      { $set: { firstName, lastName, gender, dateOfBirth, phoneNumber, contactNumber, updatedAt: new Date(), updatedBy: user._id } },
    );
    return this.get(viewer);
  }

  /** The profile picture's bytes and type (by its signature), or 404 when none is set. */
  static async picture(viewer: StaffViewer): Promise<Picture> {
    await dbConnect();
    // Not lean: a lean read gives the bytes as a BSON Binary, the document gives a Buffer.
    const picture = await ProfileImage.findOne({ userId: oid(viewer.userId) }, { buffer: 1 });
    const body = picture?.buffer && Buffer.isBuffer(picture.buffer) ? picture.buffer : null;
    const contentType = body ? pictureType(body) : null;
    if (!body || !contentType) throw new ApiError("No profile picture yet.", 404);
    return { contentType, body };
  }

  /** Sets or replaces the profile picture: a JPG, PNG, GIF or WebP file of at most 2 MB. */
  static async setPicture(viewer: StaffViewer, file: { originalname: string; size: number; buffer: Buffer }): Promise<{ pictureVersion: string }> {
    await dbConnect();
    if (file.size === 0) throw new ApiError("Choose a picture to upload.", 400);
    if (file.size > PICTURE_MAX) throw new ApiError("Pictures can be up to 2 MB. Choose a smaller picture.", 413);
    const mimetype = pictureType(file.buffer);
    if (!mimetype) throw new ApiError("Upload a JPG, PNG, GIF or WebP picture.", 415);
    const user = await loadUser(viewer);
    const now = new Date();
    await ProfileImage.updateOne(
      { userId: user._id },
      {
        $set: { originalname: file.originalname.slice(0, 200), mimetype, buffer: file.buffer, size: file.size, updatedAt: now, updatedBy: user._id },
        $setOnInsert: { createdAt: now, createdBy: user._id },
      },
      { upsert: true },
    );
    return { pictureVersion: String(now.getTime()) };
  }

  /**
   * Changes the password after checking the current one. Every session (this one too) ends, so the person signs in
   * again with the new password everywhere.
   */
  static async changePassword(viewer: StaffViewer, body: Record<string, unknown>): Promise<void> {
    await dbConnect();
    const { currentPassword, newPassword, confirmPassword } = body;
    if (typeof currentPassword !== "string" || !currentPassword) throw new ApiError("Enter your current password.", 400);
    if (typeof newPassword !== "string" || !STRONG_PASSWORD.test(newPassword)) {
      throw new ApiError("Use a new password of at least 6 characters with an upper-case letter, a lower-case letter, a number and a symbol.", 400);
    }
    if (confirmPassword !== newPassword) throw new ApiError("The new passwords do not match. Type the same new password twice.", 400);
    if (newPassword === currentPassword) throw new ApiError("Choose a new password that is different from the current one.", 400);

    const user = await User.findOne({ _id: oid(viewer.userId), isCustomer: { $ne: true } });
    if (!user) throw new ApiError("Your account could not be found. Sign in again.", 404);
    // 400, not 401: a wrong password here must not look like a lost session to the client.
    if (!(await user.comparePassword(currentPassword))) throw new ApiError("Your current password is not correct. Check it and try again.", 400);
    user.password = newPassword;
    user.passwordChangedAt = new Date(); // revokes every session issued before this moment
    user.isPasswordUpdated = true;
    user.updatedAt = new Date();
    user.updatedBy = user._id;
    await user.save();
  }
}
