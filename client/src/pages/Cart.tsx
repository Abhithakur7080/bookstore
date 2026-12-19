import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Trash2,
  ArrowRight,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import {
  useClearCartMutation,
  useDecreaseCartItemMutation,
  useIncreaseCartItemMutation,
  useRemoveFromCartMutation,
} from "@/services/cart.service";
import { BookCover } from "@/components/shared/BookCover";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  PromoCodeBox,
  type AppliedCoupon,
} from "@/components/shared/PromoCodeBox";
import {
  calculateShipping,
  formatINR,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/format";
import toast from "react-hot-toast";

const CartPage = () => {
  const { isAuthenticated } = useAuth();
  const { carts, totalCount, refetchCart, clearCartAction, replaceCartAction } =
    useCart();
  const navigate = useNavigate();

  const [clearCartMutation, { isLoading: clearing }] = useClearCartMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [increaseItemFromCart] = useIncreaseCartItemMutation();
  const [decreaseItemFromCart] = useDecreaseCartItemMutation();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const handleQuantityChange = async (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    const currentItem = carts.find((item) => item.product._id === id);
    if (!currentItem) return;

    setBusyId(id);
    try {
      if (isAuthenticated) {
        if (newQuantity > currentItem.quantity) {
          await increaseItemFromCart(id).unwrap();
        } else if (newQuantity < currentItem.quantity) {
          await decreaseItemFromCart(id).unwrap();
        }
        await refetchCart();
      } else {
        const updated = carts.map((item) =>
          item.product._id === id ? { ...item, quantity: newQuantity } : item
        );
        replaceCartAction(updated);
      }
    } catch {
      toast.error("Failed to update quantity.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (id: string, title: string) => {
    setBusyId(id);
    try {
      if (isAuthenticated) {
        await removeFromCart(id).unwrap();
      } else {
        const updated = carts.filter((item) => item.product._id !== id);
        replaceCartAction(updated);
      }
      toast.success(`Removed "${title}" from cart`);
    } catch {
      toast.error("Failed to remove item.");
    } finally {
      setBusyId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      if (isAuthenticated) {
        await clearCartMutation().unwrap();
        await refetchCart();
      } else {
        clearCartAction();
      }
      setClearDialogOpen(false);
      toast.success("Cart cleared");
    } catch {
      toast.error("Failed to clear cart.");
    }
  };

  const subtotal = carts.reduce(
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
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  if (carts.length === 0) {
    return (
      <section className="min-h-[75vh] pt-28 pb-16 px-4 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-5">
          <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
        </div>
        <h1 className="font-serif-display text-3xl font-semibold text-brand-navy mb-2">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-600 max-w-sm mb-6">
          Explore our curated selection of fiction, business, and timeless
          classics to start your next reading stack.
        </p>
        <Button
          size="lg"
          asChild
          className="bg-brand-navy hover:bg-brand-navy-light text-white"
        >
          <Link to="/shop">
            Browse Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </section>
    );
  }

  return (
    <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500"
        >
          <Link to="/" className="hover:text-brand-navy">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-medium">Shopping Cart</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy">
              Shopping Cart
            </h1>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {totalCount} {totalCount === 1 ? "item" : "items"} in your bag
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setClearDialogOpen(true)}
            className="self-start sm:self-auto text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Cart
          </Button>
        </div>

        {/* Free Shipping Progress */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm">
            {remainingForFreeShipping === 0 ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-slate-800 font-medium">
                  You have unlocked <span className="text-emerald-700 font-semibold">Free Standard Shipping</span> on this order.
                </span>
              </>
            ) : (
              <>
                <Truck className="w-4 h-4 text-brand-amber shrink-0" />
                <span className="text-slate-700">
                  Add{" "}
                  <strong className="font-semibold text-slate-900 tabular-nums">
                    {formatINR(remainingForFreeShipping)}
                  </strong>{" "}
                  more to unlock free shipping.
                </span>
              </>
            )}
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                remainingForFreeShipping === 0 ? "bg-emerald-500" : "bg-brand-amber"
              }`}
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items */}
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl divide-y divide-slate-100 overflow-hidden shadow-xs">
            {carts.map((item) => {
              const unitPrice =
                item.product.discountPrice &&
                item.product.discountPrice > 0 &&
                item.product.discountPrice < item.product.price
                  ? item.product.discountPrice
                  : item.product.price;
              const lineTotal = unitPrice * item.quantity;
              const isBusy = busyId === item.product._id;

              return (
                <div
                  key={item.product._id}
                  className="p-5 sm:p-6 flex gap-4 sm:gap-5 items-start"
                >
                  <Link
                    to={`/shop/${item.product.slug}`}
                    className="w-20 sm:w-24 shrink-0 rounded-lg overflow-hidden border border-slate-100 bg-brand-sand/50"
                  >
                    <BookCover
                      src={item.product.coverImage}
                      alt={item.product.title}
                      className="bg-transparent"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <Link
                        to={`/shop/${item.product.slug}`}
                        className="text-base font-semibold text-slate-900 hover:text-brand-navy line-clamp-2 transition-colors"
                      >
                        {item.product.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        by {item.product.author?.name || "Unknown Author"}
                      </p>
                      <div className="flex items-baseline gap-2 pt-1">
                        <span className="text-sm font-medium text-slate-800 tabular-nums">
                          {formatINR(unitPrice)}
                        </span>
                        {unitPrice < item.product.price && (
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            {formatINR(item.product.price)}
                          </span>
                        )}
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-3 pt-2.5">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50 h-8">
                          <button
                            type="button"
                            disabled={item.quantity <= 1 || isBusy}
                            onClick={() =>
                              handleQuantityChange(
                                item.product._id,
                                item.quantity - 1
                              )
                            }
                            aria-label={`Decrease quantity of ${item.product.title}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-brand-navy disabled:opacity-35 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums text-slate-900">
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" />
                            ) : (
                              item.quantity
                            )}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleQuantityChange(
                                item.product._id,
                                item.quantity + 1
                              )
                            }
                            aria-label={`Increase quantity of ${item.product.title}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-brand-navy disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleRemove(item.product._id, item.product.title)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <p className="text-base font-bold text-slate-900 tabular-nums">
                        {formatINR(lineTotal)}
                      </p>
                      <p className="text-[11px] text-slate-400">Subtotal</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
              <h2 className="text-base font-semibold text-slate-900">
                Order Summary
              </h2>

              <PromoCodeBox
                subtotal={subtotal}
                applied={appliedCoupon}
                onApply={setAppliedCoupon}
              />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({totalCount} items)</span>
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
                  <span>Standard Shipping</span>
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
                  Estimated Total
                </span>
                <span className="text-2xl font-bold text-brand-navy tabular-nums">
                  {formatINR(total)}
                </span>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={() => navigate("/checkout")}
                className="w-full h-11 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Button>

              {!isAuthenticated && (
                <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                  You'll be asked to sign in before placing your order. Your bag
                  items are saved automatically.
                </p>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>256-bit SSL encrypted checkout</span>
              </div>
            </div>

            <Link
              to="/shop"
              className="block text-center text-xs font-medium text-brand-navy hover:text-brand-amber transition-colors"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        title="Clear your shopping cart?"
        description="This will remove all items from your cart. You can always add them back from the catalog."
        confirmLabel="Clear Cart"
        loading={clearing}
        onConfirm={handleClearCart}
      />
    </div>
  );
};

export default CartPage;
