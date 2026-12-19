import { Document } from "mongoose";

export interface IAuthorSocialLinks {
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  goodreads?: string;
}

/**
 * @interface IAuthor
 * @extends Document
 * @description Represents the structure of an Author document in MongoDB.
 */
export interface IAuthor extends Document {
  name: string;
  bio?: string;
  fullBio?: string;
  image?: string;
  nationality?: string;
  birthDate?: string;
  website?: string;
  email?: string;
  genres?: string[];
  awards?: string[];
  socialLinks?: IAuthorSocialLinks;
  isFeatured?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
