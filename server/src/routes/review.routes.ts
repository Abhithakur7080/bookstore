import express, { Request, Response, NextFunction } from "express";
import reviewController from "../controllers/review.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = express.Router();

const asyncHandler = (fn: any) => (req: any, res: any, next: any) => {
  return Promise.resolve(fn(req, res, next)).catch(next);
};

// Public read
router.get("/book/:bookId", asyncHandler(reviewController.getBookReviews));

// Authenticated actions
const secured = router.use(
  authenticate as (req: Request, res: Response, next: NextFunction) => void
);

secured.post("/book/:bookId", asyncHandler(reviewController.createReview));
secured.put("/:reviewId", asyncHandler(reviewController.updateReview));
secured.delete("/:reviewId", asyncHandler(reviewController.deleteReview));
secured.post("/:reviewId/helpful", asyncHandler(reviewController.toggleHelpful));
secured.post("/:reviewId/replies", asyncHandler(reviewController.addReply));
secured.delete(
  "/:reviewId/replies/:replyId",
  asyncHandler(reviewController.deleteReply)
);

export default router;
