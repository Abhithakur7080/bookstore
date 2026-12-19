import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCompleteStripeOrderMutation } from "@/services/order.service";
import { useGetCartQuery } from "@/services/cart.service";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Receipt,
  Home,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/format";

interface OrderResult {
  _id?: string;
  totalAmount?: number;
  paymentMethod?: string;
  status?: string;
  items?: { quantity: number; price: number }[];
}

const PaymentSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);
  const sessionId = query.get("session_id");
  const success = query.get("success");
  const cancelled = query.get("cancelled");

  const [completeStripeOrder] = useCompleteStripeOrderMutation();
  const { refetch: refetchCart } = useGetCartQuery();
  const [status, setStatus] = useState<
    "processing" | "success" | "error" | "invalid"
  >("processing");
  const [orderData, setOrderData] = useState<OrderResult | null>(null);

  useEffect(() => {
    if (success === "false" || cancelled === "true") {
      setStatus("error");
      return;
    }

    if (sessionId) {
      completeStripeOrder({ sessionId })
        .unwrap()
        .then(async (res) => {
          setOrderData(res.order);
          await refetchCart();
          setStatus("success");
        })
        .catch(() => {
          setStatus("error");
        });
    } else if (!success && !cancelled && !sessionId) {
      setStatus("invalid");
    }
  }, [sessionId, success, cancelled, completeStripeOrder, refetchCart]);

  if (status === "processing") {
    return (
      <div className="min-h-[80vh] pt-28 px-4 flex flex-col items-center justify-center text-center bg-brand-paper">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-md w-full shadow-xs space-y-4">
          <Loader2 className="w-10 h-10 text-brand-navy animate-spin mx-auto" />
          <h1 className="font-serif-display text-2xl font-semibold text-brand-navy">
            Confirming your payment
          </h1>
          <p className="text-sm text-slate-600">
            Please do not close this window while we verify your transaction
            with Stripe.
          </p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-[80vh] pt-28 px-4 flex items-center justify-center bg-brand-paper">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 max-w-md w-full text-center shadow-xs space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <XCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif-display text-2xl font-semibold text-slate-900">
              Payment not completed
            </h1>
            <p className="text-sm text-slate-600">
              Your card was not charged. You can retry checkout or return to the
              bookstore.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              onClick={() => navigate("/checkout")}
              className="flex-1 bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="flex-1 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (status === "invalid") {
    return (
      <div className="min-h-[80vh] pt-28 px-4 flex items-center justify-center bg-brand-paper">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-xs space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif-display text-xl font-semibold text-slate-900">
            Session expired or invalid
          </h1>
          <p className="text-sm text-slate-600">
            We couldn't find an active payment session for this link.
          </p>
          <Button
            onClick={() => navigate("/shop")}
            className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
          >
            Return to Catalog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] pt-28 pb-16 px-4 flex items-center justify-center bg-brand-paper">
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs space-y-6 animate-fade-in-up">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-serif-display text-3xl font-semibold text-brand-navy">
              Order Confirmed
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Thank you for your purchase. A confirmation email is on its way.
            </p>
          </div>
        </div>

        {orderData && (
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono font-semibold text-slate-900">
                #{orderData._id?.slice(-8).toUpperCase() || "CONFIRMED"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Payment Method</span>
              <Badge variant="secondary" className="font-medium">
                {orderData.paymentMethod === "stripe"
                  ? "Card / UPI"
                  : "Cash on Delivery"}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Status</span>
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                {orderData.status || "Paid"}
              </Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-center font-bold text-base text-brand-navy">
              <span>Amount Paid</span>
              <span className="tabular-nums">
                {formatINR(orderData.totalAmount)}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-brand-navy">Processing</span>
          <ArrowRight className="w-3.5 h-3.5" />
          <span>Shipping</span>
          <ArrowRight className="w-3.5 h-3.5" />
          <span>Delivery</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => navigate("/orders")}
            className="flex-1 bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            View Orders
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/shop")}
            className="flex-1 cursor-pointer"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
