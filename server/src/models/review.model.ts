import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReviewReply {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  body: string;
  createdAt: Date;
}

export interface IReview extends Document {
  book: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  spoiler: boolean;
  helpfulVotes: mongoose.Types.ObjectId[];
  replies: IReviewReply[];
  createdAt: Date;
  updatedAt: Date;
}

const ReplySchema = new Schema<IReviewReply>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ReviewSchema = new Schema<IReview>(
  {
    book: {
      type: Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 140,
      default: "",
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2500,
    },
    verifiedPurchase: {
      type: Boolean,
      default: false,
    },
    spoiler: {
      type: Boolean,
      default: false,
    },
    helpfulVotes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    replies: { type: [ReplySchema], default: [] },
  },
  { timestamps: true }
);

// One primary review per user per book
ReviewSchema.index({ book: 1, user: 1 }, { unique: true });
ReviewSchema.index({ book: 1, createdAt: -1 });

const Review: Model<IReview> = mongoose.model<IReview>("Review", ReviewSchema);
export default Review;
