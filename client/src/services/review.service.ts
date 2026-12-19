import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomBaseQuery } from "./customBaseQuery";

export interface ReviewUser {
  _id: string;
  name: string;
  avatarUrl?: string;
  role?: string;
}

export interface ReviewReply {
  _id: string;
  user: ReviewUser;
  body: string;
  createdAt: string;
}

export interface BookReview {
  _id: string;
  book: string;
  user: ReviewUser;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  spoiler: boolean;
  helpfulVotes: string[];
  helpfulCount: number;
  replies: ReviewReply[];
  createdAt: string;
  updatedAt: string;
}

export interface RatingSummary {
  average: number;
  count: number;
  distribution: Record<number, number>;
}

export interface BookReviewsResponse {
  reviews: BookReview[];
  total: number;
  summary: RatingSummary;
}

export interface ReviewQueryArgs {
  bookId: string;
  sort?: "newest" | "helpful" | "highest" | "lowest";
  rating?: number | null;
}

export interface SaveReviewInput {
  bookId: string;
  rating: number;
  title?: string;
  comment: string;
  spoiler?: boolean;
}

export const reviewApi = createApi({
  reducerPath: "reviewApi",
  baseQuery: createCustomBaseQuery("/review"),
  tagTypes: ["Review"],
  endpoints: (builder) => ({
    getBookReviews: builder.query<BookReviewsResponse, ReviewQueryArgs>({
      query: ({ bookId, sort = "newest", rating }) => {
        const qs = new URLSearchParams();
        if (sort) qs.set("sort", sort);
        if (rating && rating >= 1 && rating <= 5) qs.set("rating", String(rating));
        return `/book/${bookId}?${qs.toString()}`;
      },
      providesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    createReview: builder.mutation<
      { message: string; summary: RatingSummary },
      SaveReviewInput
    >({
      query: ({ bookId, ...body }) => ({
        url: `/book/${bookId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    updateReview: builder.mutation<
      { message: string; summary: RatingSummary },
      { reviewId: string; bookId: string; rating?: number; title?: string; comment?: string; spoiler?: boolean }
    >({
      query: ({ reviewId, bookId: _bookId, ...body }) => ({
        url: `/${reviewId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    deleteReview: builder.mutation<
      { message: string; summary: RatingSummary },
      { reviewId: string; bookId: string }
    >({
      query: ({ reviewId }) => ({
        url: `/${reviewId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    toggleHelpful: builder.mutation<
      { voted: boolean; helpfulCount: number },
      { reviewId: string; bookId: string }
    >({
      query: ({ reviewId }) => ({
        url: `/${reviewId}/helpful`,
        method: "POST",
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    addReply: builder.mutation<
      { message: string },
      { reviewId: string; bookId: string; body: string }
    >({
      query: ({ reviewId, body }) => ({
        url: `/${reviewId}/replies`,
        method: "POST",
        body: { body },
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),

    deleteReply: builder.mutation<
      { message: string },
      { reviewId: string; replyId: string; bookId: string }
    >({
      query: ({ reviewId, replyId }) => ({
        url: `/${reviewId}/replies/${replyId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, { bookId }) => [{ type: "Review", id: bookId }],
    }),
  }),
});

export const {
  useGetBookReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useToggleHelpfulMutation,
  useAddReplyMutation,
  useDeleteReplyMutation,
} = reviewApi;
