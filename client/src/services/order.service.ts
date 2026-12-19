import { createApi } from "@reduxjs/toolkit/query/react";
import { createCustomBaseQuery } from "./customBaseQuery";
import type { CartItem } from "@/types/cart";

export interface PopulatedOrderProduct {
  _id: string;
  title?: string;
  slug?: string;
  coverImage?: string;
  price?: number;
  discountPrice?: number;
  author?: {
    _id?: string;
    name?: string;
  };
}

export interface OrderItemDTO {
  product?: PopulatedOrderProduct | null;
  quantity: number;
  price: number;
}

export interface OrderDTO {
  _id: string;
  items: OrderItemDTO[];
  shippingAddress?: {
    name?: string;
    address?: string;
  };
  paymentMethod: "cod" | "stripe";
  paymentStatus: "pending" | "paid" | "failed";
  totalAmount: number;
  couponCode?: string;
  discountAmount?: number;
  status: "placed" | "processing" | "shipped" | "delivered";
  stripeSessionId?: string;
  createdAt: string;
  updatedAt?: string;
}

interface OrderMutationPayload {
  items: CartItem[];
  name: string;
  address: string;
  totalAmount: number;
  couponCode?: string;
}

export interface ValidateCouponResponse {
  valid: boolean;
  code: string;
  label?: string;
  discountAmount: number;
  shipping: number;
  total: number;
  message: string;
}

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: createCustomBaseQuery("/order"),
  tagTypes: ["Order"],
  endpoints: (builder) => ({
    getMyOrders: builder.query<{ orders: OrderDTO[] }, void>({
      query: () => "/",
      providesTags: ["Order"],
    }),

    validateCoupon: builder.mutation<
      ValidateCouponResponse,
      { code: string; subtotal: number }
    >({
      query: (body) => ({
        url: "/validate-coupon",
        method: "POST",
        body,
      }),
    }),

    createPaymentIntent: builder.mutation<
      { clientSecret: string },
      { amount: number; name: string; address: string }
    >({
      query: (body) => ({
        url: "/create-payment-intent",
        method: "POST",
        body,
      }),
    }),

    createCheckoutSession: builder.mutation<
      { url: string },
      OrderMutationPayload
    >({
      query: (body) => ({
        url: "/create-checkout-session",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Order"],
    }),

    completeStripeOrder: builder.mutation<
      { message: string; order: OrderDTO },
      { sessionId: string }
    >({
      query: ({ sessionId }) => ({
        url: "/complete-stripe-order",
        method: "POST",
        body: { sessionId },
      }),
      invalidatesTags: ["Order"],
    }),

    placeCODOrder: builder.mutation<
      { message: string; order: OrderDTO },
      OrderMutationPayload
    >({
      query: (body) => ({
        url: "/place-cod-order",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  useGetMyOrdersQuery,
  useValidateCouponMutation,
  useCreatePaymentIntentMutation,
  usePlaceCODOrderMutation,
  useCreateCheckoutSessionMutation,
  useCompleteStripeOrderMutation,
} = orderApi;
