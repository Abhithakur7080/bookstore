import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  BookOpen,
  ArrowRight,
  CreditCard,
  IndianRupee,
  Loader2,
  LogIn,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { BookCover } from "@/components/shared/BookCover";
import { useAuth } from "@/hooks/useAuth";
import { useGetMyOrdersQuery, type OrderDTO } from "@/services/order.service";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

type OrderStatus = OrderDTO["status"];

const statusConfig: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: typeof Clock; step: number }
> = {
  placed: {
    label: "Placed",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Clock,
    step: 1,
  },
  processing: {
    label: "Processing",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Package,
    step: 2,
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    icon: Truck,
    step: 3,
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
    step: 4,
  },
};

const statusTabs: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "placed", label: "Placed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
];

const shortOrderId = (id: string) => `ORD-${id.slice(-8).toUpperCase()}`;

const OrdersPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data, isLoading, isError, refetch } = useGetMyOrdersQuery(undefined, {
    skip: !isAuthenticated,
  });

  const [selectedStatus, setSelectedStatus] = useState<"all" | OrderStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);

  const orders = useMemo(() => data?.orders ?? [], [data]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        selectedStatus === "all" || order.status === selectedStatus;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        shortOrderId(order._id).toLowerCase().includes(q) ||
        order._id.toLowerCase().includes(q) ||
        order.items.some((item) =>
          item.product?.title?.toLowerCase().includes(q)
        );
      return matchesStatus && matchesSearch;
    });
  }, [orders, selectedStatus, searchQuery]);

  if (authLoading) {
    return (
      <div className="min-h-[75vh] pt-28 flex items-center justify-center bg-brand-paper">
        <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="min-h-[75vh] pt-28 pb-16 px-4 flex flex-col items-center justify-center text-center bg-brand-paper">
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-brand-navy mb-4">
          <Package className="w-7 h-7" />
        </div>
        <h1 className="font-serif-display text-3xl font-semibold text-brand-navy mb-2">
          Sign in to view your orders
        </h1>
        <p className="text-sm text-slate-600 max-w-sm mb-6">
          Track shipments, view receipts, and manage all your book purchases in one place.
        </p>
        <Button
          asChild
          className="bg-brand-navy hover:bg-brand-navy-light text-white"
        >
          <Link
            to="/login"
            onClick={() => localStorage.setItem("redirectAfterLogin", "/orders")}
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </Link>
        </Button>
      </section>
    );
  }

  const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const activeCount = orders.filter((o) => o.status !== "delivered").length;

  return (
    <div className="min-h-screen bg-brand-paper pt-24 sm:pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy">
              My Orders
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track shipments, review payment status, and inspect receipts.
            </p>
          </div>
          <Button
            variant="outline"
            asChild
            className="self-start sm:self-auto bg-white border-slate-300"
          >
            <Link to="/shop">
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Orders", value: String(orders.length) },
            { label: "Delivered", value: String(deliveredCount) },
            { label: "In Progress", value: String(activeCount) },
            { label: "Total Spent", value: formatINR(totalSpent) },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-xs"
            >
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-brand-navy tabular-nums mt-1">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedStatus(tab.value)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                  selectedStatus === tab.value
                    ? "bg-brand-navy text-white"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search order ID or book title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 bg-slate-50 border-slate-200 focus:bg-white"
            />
          </div>
        </div>

        {/* Loading / Error / Empty / List */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center gap-2 text-slate-500 bg-white rounded-2xl border border-slate-200/80">
            <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
            <span className="text-sm">Loading your orders...</span>
          </div>
        ) : isError ? (
          <div className="py-16 px-6 text-center bg-white rounded-2xl border border-red-200 space-y-3">
            <p className="text-sm font-medium text-red-700">
              Unable to load your orders right now.
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try Again
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-20 px-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900">
                No orders yet
              </h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Once you place an order, it will appear here with full tracking and receipt details.
              </p>
            </div>
            <Button
              asChild
              className="bg-brand-navy hover:bg-brand-navy-light text-white"
            >
              <Link to="/shop">Explore Books</Link>
            </Button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-16 px-6 text-center space-y-2">
            <Package className="w-10 h-10 mx-auto text-slate-300" />
            <h3 className="text-base font-semibold text-slate-900">
              No matching orders
            </h3>
            <p className="text-sm text-slate-500">
              Adjust your search query or status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const cfg = statusConfig[order.status] || statusConfig.placed;
              const StatusIcon = cfg.icon;
              const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

              return (
                <div
                  key={order._id}
                  className="bg-white border border-slate-200/80 rounded-xl p-5 sm:p-6 shadow-xs hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 font-mono">
                          {shortOrderId(order._id)}
                        </h3>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
                            cfg.badgeClass
                          )}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-[10px] font-semibold uppercase",
                            order.paymentStatus === "paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : order.paymentStatus === "failed"
                              ? "bg-red-50 text-red-700"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {order.paymentMethod === "stripe" ? "Card" : "COD"} ·{" "}
                          {order.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                        <span>·</span>
                        <span>
                          {totalQty} {totalQty === 1 ? "item" : "items"}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="sm:text-right">
                        <p className="text-lg font-bold text-brand-navy tabular-nums">
                          {formatINR(order.totalAmount)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedOrder(order)}
                        className="border-slate-300 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </Button>
                    </div>
                  </div>

                  {/* Book Summary Pills */}
                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200/70 text-slate-700 px-2.5 py-1 rounded-md"
                      >
                        <BookOpen className="w-3 h-3 text-slate-400" />
                        <span className="font-medium">
                          {item.product?.title || "Book"}
                        </span>
                        <span className="text-slate-400">×{item.quantity}</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Detail Sheet */}
      <Sheet
        open={selectedOrder !== null}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0 flex flex-col">
          {selectedOrder && (() => {
            const cfg = statusConfig[selectedOrder.status] || statusConfig.placed;
            const StatusIcon = cfg.icon;
            const itemsSubtotal = selectedOrder.items.reduce(
              (sum, i) => sum + i.price * i.quantity,
              0
            );
            const shipping = Math.max(0, selectedOrder.totalAmount - itemsSubtotal);

            return (
              <>
                <SheetHeader className="px-6 py-5 border-b border-slate-100 text-left">
                  <div className="flex items-center gap-2.5">
                    <SheetTitle className="font-mono text-base font-bold text-brand-navy">
                      {shortOrderId(selectedOrder._id)}
                    </SheetTitle>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                        cfg.badgeClass
                      )}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                  </div>
                  <SheetDescription className="text-xs text-slate-500">
                    Placed on{" "}
                    {new Date(selectedOrder.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 p-6 space-y-6">
                  {/* Fulfillment Progress */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Order Progress
                    </p>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {["Placed", "Processing", "Shipped", "Delivered"].map(
                        (label, i) => {
                          const active = i + 1 <= cfg.step;
                          return (
                            <div key={label} className="space-y-1.5">
                              <div
                                className={cn(
                                  "h-1.5 rounded-full",
                                  active ? "bg-brand-navy" : "bg-slate-200"
                                )}
                              />
                              <span
                                className={cn(
                                  "text-[11px] font-medium block",
                                  active ? "text-brand-navy" : "text-slate-400"
                                )}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Items */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Items Ordered
                    </h4>
                    <div className="space-y-2.5">
                      {selectedOrder.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                        >
                          <div className="w-11 shrink-0 rounded overflow-hidden border border-slate-200/70">
                            <BookCover
                              src={item.product?.coverImage}
                              alt={item.product?.title || "Book"}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            {item.product?.slug ? (
                              <Link
                                to={`/shop/${item.product.slug}`}
                                onClick={() => setSelectedOrder(null)}
                                className="text-sm font-medium text-slate-900 hover:text-brand-navy truncate block"
                              >
                                {item.product.title}
                              </Link>
                            ) : (
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {item.product?.title || "Book"}
                              </p>
                            )}
                            <p className="text-xs text-slate-500 truncate">
                              {item.product?.author?.name || "—"} · Qty{" "}
                              {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                            {formatINR(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping & Payment */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                    <p className="font-semibold text-slate-900 text-sm mb-1">
                      Shipping & Payment
                    </p>
                    <p className="text-slate-600">
                      <span className="font-medium text-slate-800">Recipient:</span>{" "}
                      {selectedOrder.shippingAddress?.name || "—"}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-medium text-slate-800">Address:</span>{" "}
                      {selectedOrder.shippingAddress?.address || "—"}
                    </p>
                    <p className="text-slate-600 inline-flex items-center gap-1.5">
                      <span className="font-medium text-slate-800">Payment:</span>
                      {selectedOrder.paymentMethod === "stripe" ? (
                        <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      {selectedOrder.paymentMethod === "stripe"
                        ? "Card / UPI (Stripe)"
                        : "Cash on Delivery"}{" "}
                      · <span className="capitalize">{selectedOrder.paymentStatus}</span>
                    </p>
                  </div>

                  {/* Totals */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="tabular-nums">
                        {formatINR(itemsSubtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span>
                      <span className="tabular-nums">
                        {shipping === 0 ? "Free" : formatINR(shipping)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base text-brand-navy">
                      <span>Total</span>
                      <span className="tabular-nums">
                        {formatINR(selectedOrder.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default OrdersPage;
