import type { Book } from "./book";

export interface AuthorSocialLinks {
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  goodreads?: string;
}

/**
 * Represents a book author entity
 */
export interface Author {
  _id?: string;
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
  socialLinks?: AuthorSocialLinks;
  isFeatured?: boolean;
  booksCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Optional query filters for listing authors
 */
export interface AuthorQueryParams {
  search?: string;
  featured?: boolean;
  genre?: string;
  sort?: "featured" | "books" | "name" | "newest";
}

/**
 * Payload required to create a new author
 */
export interface AuthorCreateInput {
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
  socialLinks?: AuthorSocialLinks;
  isFeatured?: boolean;
}

/**
 * Payload to update an existing author (partial update)
 */
export type AuthorUpdateInput = Partial<
  AuthorCreateInput & {
    _id: string;
    createdAt: string;
    updatedAt: string;
  }
>;

/**
 * Response structure for a single author
 */
export interface AuthorResponse {
  author: Author;
  books?: Book[];
  message?: string;
}

/**
 * Response shape for a list of authors
 */
export interface AuthorListResponse {
  authors: Author[];
  total?: number;
}
