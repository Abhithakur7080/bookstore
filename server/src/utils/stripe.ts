import Stripe from "stripe";
import { serverConfig } from "../config";

let stripeClient: Stripe | null = null;

/**
 * Lazily initialize Stripe so the server can still boot in local development
 * when STRIPE_SECRET_KEY has not been configured yet.
 */
export const getStripe = (): Stripe => {
  if (!serverConfig.stripeSecretKey) {
    throw new Error(
      "Stripe is not configured. Set STRIPE_SECRET_KEY in your .env file."
    );
  }

  if (!stripeClient) {
    stripeClient = new Stripe(serverConfig.stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
    });
  }

  return stripeClient;
};

export const isStripeConfigured = (): boolean =>
  Boolean(serverConfig.stripeSecretKey);
