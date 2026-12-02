import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A staff member's profile picture (the old portal's `profileImage` collection): one per user, kept in the database. */
export interface IProfileImage {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  originalname?: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const ProfileImageSchema = new Schema<IProfileImage>({
  userId: { type: Schema.Types.ObjectId, required: true, unique: true },
  originalname: String,
  mimetype: { type: String, required: true },
  buffer: { type: Buffer, required: true },
  size: { type: Number, required: true },
  createdAt: Date,
  updatedAt: Date,
  createdBy: Schema.Types.ObjectId,
  updatedBy: Schema.Types.ObjectId,
});

const ProfileImage: Model<IProfileImage> =
  mongoose.models.ProfileImage || mongoose.model<IProfileImage>("ProfileImage", ProfileImageSchema, "profileImage");

export default ProfileImage;
