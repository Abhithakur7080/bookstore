import express, { NextFunction, Request, Response } from "express";
import orderController from "../controllers/order.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = express.Router();

const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => unknown) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// Public promo code validation (guests can preview discounts in Cart)
router.post("/validate-coupon", asyncHandler(orderController.validateCoupon));

// Protected Routes
router.use(
  authenticate as (req: Request, res: Response, next: NextFunction) => void
);

// Fetch logged-in user's orders
router.get("/", asyncHandler(orderController.getUserOrders));

// Checkout & Order Placement
router.post("/place-cod-order", asyncHandler(orderController.placeCODOrder));
router.post(
  "/create-checkout-session",
  asyncHandler(orderController.createCheckoutSession)
);
router.post(
  "/complete-stripe-order",
  asyncHandler(orderController.completeStripeOrder)
);

// Update order status
router.patch("/:orderId/status", asyncHandler(orderController.updateOrderStatus));

export default router;
