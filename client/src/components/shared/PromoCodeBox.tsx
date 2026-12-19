import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useValidateCouponMutation } from "@/services/order.service";
import { Tag, X, Loader2, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

export const COUPON_STORAGE_KEY = "activeCouponCode";

export interface AppliedCoupon {
  code: string;
  label?: string;
  discountAmount: number;
  shippingOverride?: number;
}

interface PromoCodeBoxProps {
  subtotal: number;
  applied: AppliedCoupon | null;
  onApply: (coupon: AppliedCoupon | null) => void;
}

export const PromoCodeBox = ({
  subtotal,
  applied,
  onApply,
}: PromoCodeBoxProps) => {
  const [inputCode, setInputCode] = useState("");
  const [validateCoupon, { isLoading }] = useValidateCouponMutation();

  // Auto-reapply saved promo code when Cart/Checkout mounts or subtotal changes
  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem(COUPON_STORAGE_KEY) || "";
    } catch {
      return;
    }
    if (!saved || subtotal <= 0) return;
    if (applied?.code === saved) return;

    setInputCode(saved);
    validateCoupon({ code: saved, subtotal })
      .unwrap()
      .then((res) => {
        onApply({
          code: res.code,
          label: res.label,
          discountAmount: res.discountAmount,
          shippingOverride: res.shipping,
        });
      })
      .catch(() => {
        // Keep input prefilled silently if cart doesn't meet min order yet
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const handleApply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const code = inputCode.trim().toUpperCase();
    if (!code) {
      toast.error("Enter a promo code");
      return;
    }
    try {
      const res = await validateCoupon({ code, subtotal }).unwrap();
      try {
        localStorage.setItem(COUPON_STORAGE_KEY, res.code);
      } catch {
        // ignore storage errors
      }
      onApply({
        code: res.code,
        label: res.label,
        discountAmount: res.discountAmount,
        shippingOverride: res.shipping,
      });
      toast.success(res.message || `Applied ${res.code}!`);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Invalid promo code");
    }
  };

  const handleRemove = () => {
    try {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    } catch {
      // ignore
    }
    setInputCode("");
    onApply(null);
    toast.success("Promo code removed");
  };

  return (
    <div className="space-y-2">
      {applied ? (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-emerald-900 font-mono">
                {applied.code}
              </p>
              <p className="text-[11px] text-emerald-700 truncate">
                {applied.label || "Discount applied"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove promo code"
            className="text-emerald-700 hover:text-red-600 p-1 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleApply} className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder="Promo code (e.g. TECH15)"
              className="pl-8 h-9 text-xs font-mono uppercase bg-slate-50/70"
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={isLoading}
            className="h-9 px-3.5 text-xs shrink-0 cursor-pointer hover:border-brand-navy hover:text-brand-navy"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
          </Button>
        </form>
      )}
    </div>
  );
};
