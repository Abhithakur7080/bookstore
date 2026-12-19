import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Must be a valid URL (including https://)")
  .or(z.literal(""))
  .optional();

const optionalEmail = z
  .string()
  .trim()
  .email("Must be a valid email address")
  .or(z.literal(""))
  .optional();

const socialLinksSchema = z
  .object({
    twitter: optionalUrl,
    instagram: optionalUrl,
    linkedin: optionalUrl,
    goodreads: optionalUrl,
  })
  .optional();

const stringListSchema = z
  .array(z.string().trim().min(1))
  .max(30)
  .optional();

/**
 * Schema to validate payload for creating a new author
 */
export const createAuthorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be under 120 characters"),

  bio: z.string().trim().max(600, "Short bio must be under 600 characters").optional(),

  fullBio: z
    .string()
    .trim()
    .max(5000, "Full biography must be under 5000 characters")
    .optional(),

  image: optionalUrl,
  nationality: z.string().trim().max(80).optional(),
  birthDate: z.string().trim().max(40).optional(),
  website: optionalUrl,
  email: optionalEmail,
  genres: stringListSchema,
  awards: stringListSchema,
  socialLinks: socialLinksSchema,
  isFeatured: z.boolean().optional(),
});

/**
 * Schema to validate payload for updating an existing author
 * All fields are optional to allow partial updates
 */
export const updateAuthorSchema = createAuthorSchema.partial();
