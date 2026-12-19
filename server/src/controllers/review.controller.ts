import { Request, Response } from "express";
import mongoose from "mongoose";
import Review from "../models/review.model";
import Book from "../models/book.model";
import Order from "../models/order.model";
import { StatusCode } from "../utils/statusCodes";
import {
  createReplySchema,
  createReviewSchema,
  updateReviewSchema,
} from "../validatations/review.validatation";
import { extractZodErrors } from "../utils/zodErrorHelper";

const paramStr = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

const buildSummary = async (bookId: mongoose.Types.ObjectId) => {
  const agg = await Review.aggregate([
    { $match: { book: bookId } },
    {
      $group: {
        _id: "$rating",
        count: { $sum: 1 },
      },
    },
  ]);

  const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let totalCount = 0;
  let weightedSum = 0;

  for (const row of agg) {
    const star = Number(row._id);
    const cnt = Number(row.count);
    if (star >= 1 && star <= 5) {
      distribution[star] = cnt;
      totalCount += cnt;
      weightedSum += star * cnt;
    }
  }

  const average =
    totalCount > 0 ? Math.round((weightedSum / totalCount) * 10) / 10 : 0;

  return { average, count: totalCount, distribution };
};

const syncBookRatings = async (bookId: mongoose.Types.ObjectId) => {
  const summary = await buildSummary(bookId);
  await Book.findByIdAndUpdate(bookId, {
    ratingsAverage: summary.average,
    ratingsCount: summary.count,
  });
  return summary;
};

class ReviewController {
  /**
   * Public: Get all reviews, discussion replies & rating histogram for a book
   */
  public getBookReviews = async (req: Request, res: Response) => {
    try {
      const bookId = paramStr(req.params.bookId);
      if (!mongoose.isValidObjectId(bookId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Book not found" });
      }

      const objectBookId = new mongoose.Types.ObjectId(bookId);
      const sortParam = typeof req.query.sort === "string" ? req.query.sort : "newest";
      const ratingFilter = Number(req.query.rating);

      const filter: Record<string, unknown> = { book: objectBookId };
      if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) {
        filter.rating = ratingFilter;
      }

      let reviews;
      if (sortParam === "helpful") {
        const all = await Review.find(filter)
          .populate("user", "fullName email avatarUrl role")
          .populate("replies.user", "fullName email avatarUrl role")
          .lean();
        reviews = all.sort(
          (a, b) =>
            (b.helpfulVotes?.length || 0) - (a.helpfulVotes?.length || 0) ||
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      } else {
        let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
        if (sortParam === "highest") sortOption = { rating: -1, createdAt: -1 };
        else if (sortParam === "lowest") sortOption = { rating: 1, createdAt: -1 };

        reviews = await Review.find(filter)
          .sort(sortOption)
          .populate("user", "fullName email avatarUrl role")
          .populate("replies.user", "fullName email avatarUrl role")
          .lean();
      }

      const summary = await buildSummary(objectBookId);

      // Clean public user projection (avoid exposing full emails)
      const sanitizeUser = (u: unknown) => {
        if (!u || typeof u !== "object") return { _id: "", name: "Reader", role: "user" };
        const usr = u as {
          _id?: unknown;
          fullName?: string;
          email?: string;
          avatarUrl?: string;
          role?: string;
        };
        const fallbackName = usr.email ? usr.email.split("@")[0] : "Reader";
        return {
          _id: String(usr._id || ""),
          name: usr.fullName || fallbackName,
          avatarUrl: usr.avatarUrl || "",
          role: usr.role || "user",
        };
      };

      const shaped = reviews.map((r) => ({
        ...r,
        user: sanitizeUser(r.user),
        helpfulCount: r.helpfulVotes?.length || 0,
        helpfulVotes: (r.helpfulVotes || []).map(String),
        replies: (r.replies || []).map((rep) => ({
          ...rep,
          user: sanitizeUser(rep.user),
        })),
      }));

      return res.status(StatusCode.OK).json({
        reviews: shaped,
        total: shaped.length,
        summary,
      });
    } catch (error) {
      console.error("Get Book Reviews Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to load reviews" });
    }
  };

  /**
   * Authenticated: Create (or update existing) review for a book
   */
  public createReview = async (req: Request, res: Response) => {
    const result = createReviewSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid review", errors });
    }

    try {
      const bookId = paramStr(req.params.bookId);
      const userId = req.user?.id;
      if (!userId) {
        return res
          .status(StatusCode.Unauthorized)
          .json({ message: "Please sign in to post a review" });
      }
      if (!mongoose.isValidObjectId(bookId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Book not found" });
      }

      const bookExists = await Book.exists({ _id: bookId });
      if (!bookExists) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Book not found" });
      }

      const objectBookId = new mongoose.Types.ObjectId(bookId);
      const objectUserId = new mongoose.Types.ObjectId(userId);

      // Check verified purchase in Orders collection
      const hasOrder = await Order.exists({
        user: objectUserId,
        "items.product": objectBookId,
        status: { $in: ["paid", "processing", "shipped", "delivered", "completed"] },
      });

      const existing = await Review.findOne({
        book: objectBookId,
        user: objectUserId,
      });

      let review;
      if (existing) {
        existing.rating = result.data.rating;
        existing.title = result.data.title || "";
        existing.comment = result.data.comment;
        existing.spoiler = Boolean(result.data.spoiler);
        if (hasOrder) existing.verifiedPurchase = true;
        review = await existing.save();
      } else {
        review = await Review.create({
          book: objectBookId,
          user: objectUserId,
          rating: result.data.rating,
          title: result.data.title || "",
          comment: result.data.comment,
          spoiler: Boolean(result.data.spoiler),
          verifiedPurchase: Boolean(hasOrder),
        });
        await Book.findByIdAndUpdate(objectBookId, {
          $addToSet: { reviews: review._id },
        });
      }

      const summary = await syncBookRatings(objectBookId);

      return res.status(existing ? StatusCode.OK : StatusCode.Created).json({
        message: existing ? "Review updated" : "Thank you for your review!",
        reviewId: review._id,
        summary,
      });
    } catch (error) {
      console.error("Create Review Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to save review" });
    }
  };

  /**
   * Authenticated: Update own review
   */
  public updateReview = async (req: Request, res: Response) => {
    const result = updateReviewSchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid review", errors });
    }

    try {
      const reviewId = paramStr(req.params.reviewId);
      const userId = req.user?.id;
      if (!mongoose.isValidObjectId(reviewId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const review = await Review.findById(reviewId);
      if (!review) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      if (String(review.user) !== String(userId)) {
        return res
          .status(StatusCode.Forbidden)
          .json({ message: "You can only edit your own review" });
      }

      if (result.data.rating !== undefined) review.rating = result.data.rating;
      if (result.data.title !== undefined) review.title = result.data.title;
      if (result.data.comment !== undefined) review.comment = result.data.comment;
      if (result.data.spoiler !== undefined) review.spoiler = result.data.spoiler;

      await review.save();
      const summary = await syncBookRatings(review.book);

      return res.status(StatusCode.OK).json({
        message: "Review updated",
        summary,
      });
    } catch (error) {
      console.error("Update Review Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to update review" });
    }
  };

  /**
   * Authenticated: Delete review (owner or admin)
   */
  public deleteReview = async (req: Request, res: Response) => {
    try {
      const reviewId = paramStr(req.params.reviewId);
      const userId = req.user?.id;
      const isAdmin = req.user?.role === "admin";
      if (!mongoose.isValidObjectId(reviewId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const review = await Review.findById(reviewId);
      if (!review) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      if (String(review.user) !== String(userId) && !isAdmin) {
        return res
          .status(StatusCode.Forbidden)
          .json({ message: "Not authorized to delete this review" });
      }

      const bookId = review.book;
      await review.deleteOne();
      await Book.findByIdAndUpdate(bookId, {
        $pull: { reviews: review._id },
      });
      const summary = await syncBookRatings(bookId);

      return res.status(StatusCode.OK).json({
        message: "Review deleted",
        summary,
      });
    } catch (error) {
      console.error("Delete Review Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to delete review" });
    }
  };

  /**
   * Authenticated: Toggle helpful upvote on a review
   */
  public toggleHelpful = async (req: Request, res: Response) => {
    try {
      const reviewId = paramStr(req.params.reviewId);
      const userId = req.user?.id;
      if (!mongoose.isValidObjectId(reviewId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const review = await Review.findById(reviewId);
      if (!review) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const uid = String(userId);
      const idx = review.helpfulVotes.findIndex((id) => String(id) === uid);
      let voted = false;
      if (idx >= 0) {
        review.helpfulVotes.splice(idx, 1);
      } else {
        review.helpfulVotes.push(new mongoose.Types.ObjectId(userId));
        voted = true;
      }

      await review.save();
      return res.status(StatusCode.OK).json({
        voted,
        helpfulCount: review.helpfulVotes.length,
      });
    } catch (error) {
      console.error("Toggle Helpful Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to update helpful vote" });
    }
  };

  /**
   * Authenticated: Add a discussion reply to a review
   */
  public addReply = async (req: Request, res: Response) => {
    const result = createReplySchema.safeParse(req.body);
    if (!result.success) {
      const errors = extractZodErrors(result.error.errors);
      return res
        .status(StatusCode.BadRequest)
        .json({ message: Object.values(errors)[0] || "Invalid reply", errors });
    }

    try {
      const reviewId = paramStr(req.params.reviewId);
      const userId = req.user?.id;
      if (!mongoose.isValidObjectId(reviewId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const review = await Review.findById(reviewId);
      if (!review) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      review.replies.push({
        _id: new mongoose.Types.ObjectId(),
        user: new mongoose.Types.ObjectId(userId),
        body: result.data.body,
        createdAt: new Date(),
      });

      await review.save();
      return res.status(StatusCode.Created).json({
        message: "Reply posted",
      });
    } catch (error) {
      console.error("Add Reply Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to post reply" });
    }
  };

  /**
   * Authenticated: Delete a reply (owner or admin)
   */
  public deleteReply = async (req: Request, res: Response) => {
    try {
      const reviewId = paramStr(req.params.reviewId);
      const replyId = paramStr(req.params.replyId);
      const userId = req.user?.id;
      const isAdmin = req.user?.role === "admin";

      if (!mongoose.isValidObjectId(reviewId) || !mongoose.isValidObjectId(replyId)) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Reply not found" });
      }

      const review = await Review.findById(reviewId);
      if (!review) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Review not found" });
      }

      const replyIdx = review.replies.findIndex((rep) => String(rep._id) === replyId);
      if (replyIdx === -1) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Reply not found" });
      }

      if (String(review.replies[replyIdx].user) !== String(userId) && !isAdmin) {
        return res
          .status(StatusCode.Forbidden)
          .json({ message: "Not authorized to delete this reply" });
      }

      review.replies.splice(replyIdx, 1);
      await review.save();

      return res.status(StatusCode.OK).json({ message: "Reply deleted" });
    } catch (error) {
      console.error("Delete Reply Error:", error);
      return res
        .status(StatusCode.InternalServerError)
        .json({ message: "Failed to delete reply" });
    }
  };
}

export default new ReviewController();
