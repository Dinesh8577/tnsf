import mongoose, { Schema, type Model, type Types } from "mongoose";

/** A state from the old member portal: where state staff work, and the parent of districts. */
export interface IState {
  _id: Types.ObjectId;
  tenantId?: string;
  stateName: string;
  stateCode?: string;
  countryId?: Types.ObjectId;
  isActive: boolean;
}

const StateSchema = new Schema<IState>({
  tenantId: String,
  stateName: { type: String, required: true, trim: true },
  stateCode: String,
  countryId: Schema.Types.ObjectId,
  isActive: { type: Boolean, default: true },
});

const State: Model<IState> = mongoose.models.State || mongoose.model<IState>("State", StateSchema, "state");

export default State;
