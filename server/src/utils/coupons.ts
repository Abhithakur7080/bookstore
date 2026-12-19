export interface CouponRule {
  code: string;
  label: string;
  type: "percent" | "flat" | "freeship";
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
}

export const ACTIVE_COUPONS: Record<string, CouponRule> = {
  TECH15: {
    code: "TECH15",
    label: "15% off (up to ₹500)",
    type: "percent",
    value: 15,
    minSubtotal: 299,
    maxDiscount: 500,
  },
  READ10: {
    code: "READ10",
    label: "10% off (up to ₹400)",
    type: "percent",
    value: 10,
    minSubtotal: 699,
    maxDiscount: 400,
  },
  FREESHIP: {
    code: "FREESHIP",
    label: "Free standard delivery",
    type: "freeship",
    value: 0,
    minSubtotal: 0,
  },
  WELCOME50: {
    code: "WELCOME50",
    label: "₹50 off your order",
    type: "flat",
    value: 50,
    minSubtotal: 199,
  },
  READMORE100: {
    code: "READMORE100",
    label: "₹100 off your order",
    type: "flat",
    value: 100,
    minSubtotal: 499,
  },
};

export interface CouponEvaluation {
  valid: boolean;
  code: string;
  label?: string;
  discountAmount: number;
  shippingOverride?: number;
  error?: string;
}

export const evaluateCoupon = (
  rawCode: string | undefined,
  subtotal: number,
  baseShipping: number
): CouponEvaluation => {
  const code = (rawCode || "").trim().toUpperCase();
  if (!code) {
    return { valid: false, code: "", discountAmount: 0, error: "Enter a promo code" };
  }

  const rule = ACTIVE_COUPONS[code];
  if (!rule) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      error: `Promo code "${code}" is invalid or expired.`,
    };
  }

  if (subtotal < rule.minSubtotal) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      error: `${code} requires a minimum subtotal of ₹${rule.minSubtotal}.`,
    };
  }

  if (rule.type === "freeship") {
    return {
      valid: true,
      code,
      label: rule.label,
      discountAmount: 0,
      shippingOverride: 0,
    };
  }

  let discount =
    rule.type === "percent"
      ? Math.round((subtotal * rule.value) / 100)
      : rule.value;

  if (rule.maxDiscount !== undefined) {
    discount = Math.min(discount, rule.maxDiscount);
  }
  discount = Math.min(discount, Math.max(0, subtotal - 1)); // never reduce total to <= 0

  return {
    valid: true,
    code,
    label: rule.label,
    discountAmount: discount,
    shippingOverride: baseShipping,
  };
};
