import { z } from "zod";

/**
 * Schema for validating user profile update data
 * All fields are optional to allow partial updates
 */
export const updateUserSchema = z.object({
  fullName: z
    .string()
    .min(3, "Full name must be at least 3 characters")
    .max(100, "Full name must be under 100 characters")
    .optional(),

  phone: z
    .string()
    .regex(/^\d{10}$/, "Phone must be 10 digits")
    .optional(),

  gender: z.enum(["male", "female", "other"]).optional(),

  dob: z.string().optional(),

  avatarUrl: z.string().url("Invalid avatar URL").optional(),

  preferences: z
    .object({
      newsletterSubscribed: z.boolean().optional(),
      favoriteGenres: z.array(z.string()).optional(),
      language: z.string().optional(),
      currency: z.string().optional(),
    })
    .optional(),
});

export const toggleNewsletterSchema = z.object({
  subscribed: z.boolean({
    required_error: "Subscription status is required",
    invalid_type_error: "Subscribed must be a boolean",
  }),
});

export const adminToggleSubscriberSchema = z.object({
  subscribed: z.boolean(),
});

const mailTemplateEnum = z
  .enum(["blank", "digest", "new-releases", "offer", "author-spotlight", "announcement"])
  .optional();

const mailAudienceEnum = z
  .enum(["subscribers", "all-users", "selected", "custom"])
  .optional();

export const sendNewsletterSchema = z.object({
  subject: z
    .string({ required_error: "Subject is required" })
    .trim()
    .min(2, "Subject must be at least 2 characters")
    .max(200, "Subject must be under 200 characters"),

  html: z
    .string({ required_error: "HTML content is required" })
    .min(5, "Email content must be at least 5 characters"),

  previewText: z.string().max(240).optional(),
  bodyText: z.string().optional(),
  template: mailTemplateEnum,
  audience: mailAudienceEnum,
  recipients: z.array(z.string().email("Invalid recipient email")).optional(),
  draftId: z.string().optional(),
  isTest: z.boolean().optional(),
  testEmail: z.string().email("Invalid test email").optional(),
});

export const saveMailDraftSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required").max(200),
  previewText: z.string().max(240).optional(),
  html: z.string().default("<p></p>"),
  bodyText: z.string().optional(),
  template: mailTemplateEnum,
  audience: mailAudienceEnum,
  recipients: z.array(z.string().email()).optional(),
});
