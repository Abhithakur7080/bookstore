import mongoose, { Schema, Document, Model } from "mongoose";

export type MailTemplateKey =
  | "blank"
  | "digest"
  | "new-releases"
  | "offer"
  | "author-spotlight"
  | "announcement";

export type MailAudience = "subscribers" | "all-users" | "selected" | "custom";

export type MailCampaignStatus = "draft" | "sent" | "partial" | "failed";

export interface IMailCampaign extends Document {
  subject: string;
  previewText?: string;
  html: string;
  bodyText?: string;
  template: MailTemplateKey;
  audience: MailAudience;
  recipients: string[];
  sentCount: number;
  failedCount: number;
  status: MailCampaignStatus;
  createdBy?: mongoose.Types.ObjectId;
  sentAt?: Date;
  errorSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MailCampaignSchema = new Schema<IMailCampaign>(
  {
    subject: { type: String, required: true, trim: true },
    previewText: { type: String, trim: true, default: "" },
    html: { type: String, required: true },
    bodyText: { type: String, default: "" },
    template: {
      type: String,
      enum: ["blank", "digest", "new-releases", "offer", "author-spotlight", "announcement"],
      default: "blank",
    },
    audience: {
      type: String,
      enum: ["subscribers", "all-users", "selected", "custom"],
      default: "subscribers",
    },
    recipients: { type: [String], default: [] },
    sentCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "sent", "partial", "failed"],
      default: "draft",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    sentAt: { type: Date },
    errorSummary: { type: String, default: "" },
  },
  { timestamps: true }
);

MailCampaignSchema.index({ status: 1, createdAt: -1 });

const MailCampaign: Model<IMailCampaign> = mongoose.model<IMailCampaign>(
  "MailCampaign",
  MailCampaignSchema
);

export default MailCampaign;
