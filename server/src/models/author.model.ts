import mongoose, { Schema, Model } from "mongoose";
import { IAuthor } from "../types/author";

const SocialLinksSchema = new Schema(
  {
    twitter: { type: String, trim: true },
    instagram: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    goodreads: { type: String, trim: true },
  },
  { _id: false }
);

const AuthorSchema = new Schema<IAuthor>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    bio: { type: String, trim: true },
    fullBio: { type: String, trim: true },
    image: { type: String, trim: true },
    nationality: { type: String, trim: true },
    birthDate: { type: String, trim: true },
    website: { type: String, trim: true },
    email: { type: String, trim: true },
    genres: { type: [String], default: [] },
    awards: { type: [String], default: [] },
    socialLinks: { type: SocialLinksSchema, default: {} },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AuthorSchema.index({ name: "text", bio: "text", nationality: "text", genres: "text" });
AuthorSchema.index({ isFeatured: -1, name: 1 });

const author: Model<IAuthor> = mongoose.model<IAuthor>("Author", AuthorSchema);
export default author;
