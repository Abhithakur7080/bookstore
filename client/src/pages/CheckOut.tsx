import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard,
  IndianRupee,
  ShieldCheck,
  Lock,
  Loader2,
  Check,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";
import { useGetCartQuery } from "@/services/cart.service";
import {
  useCreateCheckoutSessionMutation,
  usePlaceCODOrderMutation,
} from "@/services/order.service";
import toast from "react-hot-toast";
import { BookCover } from "@/components/shared/BookCover";
import {
  COUPON_STORAGE_KEY,
  PromoCodeBox,
  type AppliedCoupon,
} from "@/components/shared/PromoCodeBox";
import { calculateShipping, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Please enter the recipient's full name"),
  address: z
    .string()
    .trim()
    .min(10, "Please enter a complete street address, city, and PIN code"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { data, isLoading: cartLoading, refetch: refetchCart } =
    useGetCartQuery();
  const [createCheckout] = useCreateCheckoutSessionMutation();
  const [placeCODOrder] = usePlaceCODOrderMutation();

  const [paymentType, setPaymentType] = useState<"stripe" | "cod">("stripe");
  const [submitting, setSubmitting] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const cart = data?.items ?? [];

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: "", address: "" },
  });

  const subtotal = cart.reduce(
    (acc, item) =>
      acc +
      (item.product.discountPrice &&
      item.product.discountPrice > 0 &&
      item.product.discountPrice < item.product.price
        ? item.product.discountPrice
        : item.product.price) *
        item.quantity,
    0
  );
  const baseShipping = calculateShipping(subtotal);
  const shipping =
    appliedCoupon?.shippingOverride !== undefined
      ? appliedCoupon.shippingOverride
      : baseShipping;
  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const total = Math.max(1, subtotal - discountAmount + shipping);

  const onSubmit = async (values: CheckoutFormData) => {
    if (cart.length === 0) return;
    setSubmitting(true);

    try {
      if (paymentType === "cod") {
        await placeCODOrder({
          items: cart,
          name: values.name,
          address: values.address,
          totalAmount: total,
          couponCode: appliedCoupon?.code,
        }).unwrap();
        try {
          localStorage.removeItem(COUPON_STORAGE_KEY);
        } catch {
          // ignore
        }
        await refetchCart();
        toast.success("Order placed with Cash on Delivery!");
        navigate("/orders");
      } else {
        const res = await createCheckout({
          items: cart,
          name: values.name,
          address: values.address,
          totalAmount: total,
          couponCode: appliedCoupon?.code,
        }).unwrap();
        try {
          localStorage.removeItem(COUPON_STORAGE_KEY);
        } catch {
          // ignore
        }
        window.location.href = res.url;
      }
    } catch (err) {
      const apiErr = err as { data?: { message?: string; errors?: Record<string, string> } };
      const firstFieldError = apiErr?.data?.errors
        ? Object.values(apiErr.data.errors)[0]
        : undefined;
      toast.error(
        apiErr?.data?.message ||
          firstFieldError ||
          "Unable to place your order. Please verify details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="min-h-[70vh] pt-28 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="min-h-[75vh] pt-28 pb-16 px-4 flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-serif-display text-2xl font-semibold text-brand-navy">
          Nothing to check out yet
        </h1>
        <p className="text-sm text-slate-600 max-w-sm">
          Add books to your cart before proceeding to checkout.
        </p>
        <Button
          asChild
          className="bg-brand-navy hover:bg-brand-navy-light text-white"
        >
          <Link to="/shop">Explore Catalog</Link>
        </Button>
      </section>
    );
  }

  return (
    <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Progress Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-navy transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Cart
            </Link>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy">
              Secure Checkout
            </h1>
          </div>

          <ol className="flex items-center gap-2 text-xs font-medium">
            <li className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
              Cart
            </li>
            <span className="w-6 h-px bg-slate-300" />
            <li className="flex items-center gap-1.5 text-brand-navy font-semibold">
              <span className="w-5 h-5 rounded-full bg-brand-navy text-white flex items-center justify-center text-[10px]">
                2
              </span>
              Shipping & Payment
            </li>
            <span className="w-6 h-px bg-slate-200" />
            <li className="flex items-center gap-1.5 text-slate-400">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px]">
                3
              </span>
              Confirmed
            </li>
          </ol>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Form Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Shipping Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    1. Shipping Details
                  </h2>
                  <span className="text-xs text-slate-400">Required</span>
                </div>

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Aarav Sharma"
                          autoComplete="name"
                          className="h-10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Delivery Address
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="House/Flat No., Street, Landmark, City, State, PIN Code"
                          rows={3}
                          autoComplete="street-address"
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Payment Method Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
                <h2 className="text-base font-semibold text-slate-900">
                  2. Payment Method
                </h2>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  role="radiogroup"
                  aria-label="Payment method"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentType === "stripe"}
                    onClick={() => setPaymentType("stripe")}
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer",
                      paymentType === "stripe"
                        ? "border-brand-navy bg-slate-50/80"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    )}
                  >
                    <span
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                        paymentType === "stripe"
                          ? "bg-brand-navy text-white"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      <CreditCard className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        Card / UPI
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Powered by Stripe Checkout
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentType === "cod"}
                    onClick={() => setPaymentType("cod")}
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all cursor-pointer",
                      paymentType === "cod"
                        ? "border-brand-navy bg-slate-50/80"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    )}
                  >
                    <span
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                        paymentType === "cod"
                          ? "bg-brand-navy text-white"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      <IndianRupee className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Pay when your books arrive
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>
                    {paymentType === "stripe"
                      ? "You will be redirected to Stripe's encrypted checkout to complete payment."
                      : "Keep exact change ready at delivery. You can track status anytime in My Orders."}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Summary Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Order Summary ({cart.length})
                </h2>

                <div className="max-h-72 overflow-y-auto pr-1 divide-y divide-slate-100">
                  {cart.map((item) => {
                    const price =
                      item.product.discountPrice &&
                      item.product.discountPrice > 0 &&
                      item.product.discountPrice < item.product.price
                        ? item.product.discountPrice
                        : item.product.price;
                    return (
                      <div
                        key={item.product._id}
                        className="flex gap-3 py-3 first:pt-0"
                      >
                        <div className="w-12 shrink-0 rounded overflow-hidden border border-slate-100 bg-brand-sand/50">
                          <BookCover
                            src={item.product.coverImage}
                            alt={item.product.title}
                            className="bg-transparent"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {item.product.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            Qty {item.quantity} × {formatINR(price)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                          {formatINR(item.quantity * price)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                <PromoCodeBox
                  subtotal={subtotal}
                  applied={appliedCoupon}
                  onApply={setAppliedCoupon}
                />

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && appliedCoupon && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promo ({appliedCoupon.code})</span>
                      <span className="font-semibold tabular-nums">
                        -{formatINR(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span
                      className={`font-medium tabular-nums ${
                        shipping === 0 ? "text-emerald-700" : "text-slate-900"
                      }`}
                    >
                      {shipping === 0 ? "Free" : formatINR(shipping)}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-baseline">
                  <span className="text-base font-semibold text-slate-900">
                    Total Due
                  </span>
                  <span className="text-2xl font-bold text-brand-navy tabular-nums">
                    {formatINR(total)}
                  </span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full h-11 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {paymentType === "stripe"
                        ? "Redirecting to Stripe..."
                        : "Placing Order..."}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      {paymentType === "stripe"
                        ? `Pay ${formatINR(total)} Securely`
                        : `Place Order (${formatINR(total)})`}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default CheckoutPage;
