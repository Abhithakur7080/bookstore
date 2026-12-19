import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z
    .number({ required_error: "Rating is required" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
  title: z.string().trim().max(140, "Headline must be under 140 characters").optional(),
  comment: z
    .string({ required_error: "Review text is required" })
    .trim()
    .min(5, "Please write at least 5 characters")
    .max(2500, "Review must be under 2500 characters"),
  spoiler: z.boolean().optional(),
});

export const updateReviewSchema = createReviewSchema.partial();

export const createReplySchema = z.object({
  body: z
    .string({ required_error: "Reply cannot be empty" })
    .trim()
    .min(2, "Reply must be at least 2 characters")
    .max(1000, "Reply must be under 1000 characters"),
});
