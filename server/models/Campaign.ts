import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CampaignSchema = new Schema(
  {
    creator: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    goalAlgos: { type: Number, required: true },
    deadline: { type: Date, required: true },
    raisedAlgos: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "succeeded", "failed"], default: "active" },
  },
  { timestamps: true },
);

export type CampaignDoc = InferSchemaType<typeof CampaignSchema> & { _id: string };

export function getCampaignModel(): Model<CampaignDoc> {
  return mongoose.models.Campaign || mongoose.model<CampaignDoc>("Campaign", CampaignSchema);
}
