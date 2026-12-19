import { Request, Response } from "express";
import { getStripe, isStripeConfigured } from "../utils/stripe";
import { StatusCode } from "../utils/statusCodes";
import Order from "../models/order.model";
import User from "../models/user.model";
import Book from "../models/book.model";
import { serverConfig } from "../config";
import { extractZodErrors } from "../utils/zodErrorHelper";
import { MergeCart } from "../validatations/cart.validatation";
import {
  CompleteStripeOrderSchema,
  CreateCheckoutSessionSchema,
} from "../validatations/order.validatations";

const FREE_SHIPPING_THRESHOLD = 500;
const STANDARD_SHIPPING_FEE = 49;

const getEffectivePrice = (product: Record<string, any> | undefined): number => {
  const price = Number(product?.price) || 0;
  const discountPrice = Number(product?.discountPrice) || 0;
  if (discountPrice > 0 && discountPrice < price) return discountPrice;
  return price;
};

class OrderController {
  /**
   * Create Stripe checkout session (stores pending Order in DB to avoid metadata truncation)
   */
  public createCheckoutSession = async (req: Request, res: Response) => {
    try {
      if (!isStripeConfigured()) {
        return res.status(StatusCode.ServiceUnavailable).json({
          message:
            "Stripe payments are not configured yet. Please set STRIPE_SECRET_KEY in .env or choose Cash on Delivery.",
        });
      }

      const result = CreateCheckoutSessionSchema.safeParse(req.body);
      if (!result.success) {
        return res
          .status(StatusCode.BadRequest)
          .json({ errors: extractZodErrors(result.error.errors) });
      }

      const { items, name, address } = result.data;
      const userId = req.user.id;

      if (!items.length) {
        return res
          .status(StatusCode.BadRequest)
          .json({ message: "Cart is empty" });
      }

      const subtotal = items.reduce(
        (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
        0
      );
      const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const computedTotal = subtotal + shipping;

      // Save pending order first so Stripe metadata only needs the orderId
      const pendingOrder = await this.createOrder({
        userId,
        items,
        name,
        address,
        totalAmount: computedTotal,
        paymentMethod: "stripe",
        paymentStatus: "pending",
      });

      const line_items = items.map((item) => ({
        price_data: {
          currency: "inr",
          product_data: {
            name: item.product?.title || item.product?.name || "Book",
          },
          unit_amount: Math.round(getEffectivePrice(item.product) * 100),
        },
        quantity: item.quantity,
      }));

      if (shipping > 0) {
        line_items.push({
          price_data: {
            currency: "inr",
            product_data: {
              name: "Standard Shipping",
            },
            unit_amount: shipping * 100,
          },
          quantity: 1,
        });
      }

      const stripe = getStripe();
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items,
        success_url: `${serverConfig.frontendUrl}/payment?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${serverConfig.frontendUrl}/payment?success=false&cancelled=true`,
        customer_email: req.user.email,
        metadata: {
          orderId: String(pendingOrder._id),
          userId: String(userId),
        },
      });

      await Order.findByIdAndUpdate(pendingOrder._id, {
        stripeSessionId: session.id,
      });

      return res.status(StatusCode.OK).json({ url: session.url });
    } catch (error) {
      console.error("Checkout Session Error:", error);
      return res.status(StatusCode.InternalServerError).json({
        message: "Failed to create checkout session",
        error,
      });
    }
  };

  /**
   * Complete Stripe payment and finalize pending order (idempotent)
   */
  public completeStripeOrder = async (req: Request, res: Response) => {
    try {
      if (!isStripeConfigured()) {
        return res.status(StatusCode.ServiceUnavailable).json({
          message:
            "Stripe payments are not configured yet. Please set STRIPE_SECRET_KEY in .env.",
        });
      }

      const result = CompleteStripeOrderSchema.safeParse(req.body);
      if (!result.success) {
        return res
          .status(StatusCode.BadRequest)
          .json({ errors: extractZodErrors(result.error.errors) });
      }

      const { sessionId } = result.data;
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      const orderId = session.metadata?.orderId;
      const userId = session.metadata?.userId || req.user.id;

      // Prefer updating the pre-created pending Order by ID or sessionId
      const existingOrder = orderId
        ? await Order.findById(orderId)
        : await Order.findOne({ stripeSessionId: sessionId });

      if (existingOrder) {
        if (existingOrder.paymentStatus !== "paid") {
          existingOrder.paymentStatus = "paid";
          existingOrder.stripeSessionId = sessionId;
          await existingOrder.save();
          await this.clearUserCart(userId, String(existingOrder._id));
        }

        return res.status(StatusCode.OK).json({
          message: "Order confirmed successfully",
          order: existingOrder,
        });
      }

      return res.status(StatusCode.NotFound).json({
        message: "Order not found for this payment session",
      });
    } catch (error) {
      console.error("Complete Stripe Order Error:", error);
      return res.status(StatusCode.InternalServerError).json({
        message: "Failed to complete Stripe order",
        error,
      });
    }
  };

  /**
   * Place Cash on Delivery order
   */
  public placeCODOrder = async (req: Request, res: Response) => {
    try {
      const result = CreateCheckoutSessionSchema.safeParse(req.body);
      if (!result.success) {
        return res
          .status(StatusCode.BadRequest)
          .json({ errors: extractZodErrors(result.error.errors) });
      }

      const { items, name, address } = result.data;
      const userId = req.user.id;

      if (!items.length) {
        return res
          .status(StatusCode.BadRequest)
          .json({ message: "Cart is empty" });
      }

      const subtotal = items.reduce(
        (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
        0
      );
      const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const computedTotal = subtotal + shipping;

      const order = await this.createOrder({
        userId,
        items,
        name,
        address,
        totalAmount: computedTotal,
        paymentMethod: "cod",
        paymentStatus: "pending",
      });

      await this.clearUserCart(userId, String(order._id));

      return res.status(StatusCode.Created).json({
        message: "Order placed with Cash on Delivery",
        order,
      });
    } catch (error) {
      console.error("COD Order Error:", error);
      return res.status(StatusCode.InternalServerError).json({
        message: "Failed to place COD order",
        error,
      });
    }
  };

  private async createOrder({
    userId,
    items,
    name,
    address,
    totalAmount,
    paymentMethod,
    paymentStatus,
    stripeSessionId,
  }: {
    userId: string;
    items: MergeCart;
    name: string;
    address: string;
    totalAmount: number;
    paymentMethod: "cod" | "stripe";
    paymentStatus: "pending" | "paid";
    stripeSessionId?: string;
  }) {
    return await Order.create({
      user: userId,
      items: items.map((item) => ({
        product:
          item.product?._id ||
          item.product?.id ||
          "000000000000000000000000",
        quantity: item.quantity,
        price: getEffectivePrice(item.product),
      })),
      shippingAddress: { name, address },
      paymentMethod,
      paymentStatus,
      totalAmount,
      status: "placed",
      stripeSessionId,
    });
  }

  private async clearUserCart(userId: string, orderId: string) {
    await User.findByIdAndUpdate(userId, {
      $addToSet: { orders: orderId },
      $set: { cart: [] },
    });
  }

  /**
   * Get orders of the logged-in user (populated with book & author)
   */
  public getUserOrders = async (req: Request, res: Response) => {
    try {
      const userId = req.user.id;

      const orders = await Order.find({ user: userId })
        .populate({
          path: "items.product",
          model: Book,
          select: "title slug coverImage price discountPrice author",
          populate: {
            path: "author",
            select: "name",
          },
        })
        .sort({ createdAt: -1 });

      return res.status(StatusCode.OK).json({ orders });
    } catch (error) {
      console.error("Get User Orders Error:", error);
      return res.status(StatusCode.InternalServerError).json({
        message: "Failed to fetch user orders",
        error,
      });
    }
  };

  /**
   * Admin: Update order status
   */
  public updateOrderStatus = async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      const { status } = req.body;

      const validStatuses = ["placed", "processing", "shipped", "delivered"];

      if (!validStatuses.includes(status)) {
        return res
          .status(StatusCode.BadRequest)
          .json({ message: "Invalid status" });
      }

      const order = await Order.findByIdAndUpdate(
        orderId,
        { status },
        { new: true }
      ).populate("items.product");

      if (!order) {
        return res
          .status(StatusCode.NotFound)
          .json({ message: "Order not found" });
      }

      return res.status(StatusCode.OK).json({
        message: "Order status updated successfully",
        order,
      });
    } catch (error) {
      console.error("Update Order Status Error:", error);
      return res.status(StatusCode.InternalServerError).json({
        message: "Failed to update order status",
        error,
      });
    }
  };
}

export default new OrderController();
