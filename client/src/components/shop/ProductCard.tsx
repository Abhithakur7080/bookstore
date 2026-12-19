import { useState } from "react";
import { ShoppingBag, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToCartMutation } from "@/services/cart.service";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";
import type { Book } from "@/types/book";
import type { CartItem } from "@/types/cart";
import { useDispatch } from "react-redux";
import { addToCart as addToGuestCart } from "@/features/cartSlice";
import { Link } from "react-router-dom";
import { BookCover } from "@/components/shared/BookCover";
import { StarRating } from "@/components/shared/StarRating";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  book: Book;
  compact?: boolean;
  className?: string;
}

const ProductCard = ({ book, compact = false, className }: ProductCardProps) => {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const [addToCart] = useAddToCartMutation();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const discountPct = getDiscountPercent(book.price, book.discountPrice);
  const effectivePrice =
    book.discountPrice && book.discountPrice > 0 && book.discountPrice < book.price
      ? book.discountPrice
      : book.price;
  const outOfStock = typeof book.stock === "number" && book.stock <= 0;
  const lowStock = !outOfStock && typeof book.stock === "number" && book.stock <= 5;
  const primaryCategory = book.categories?.[0]?.name;

  const handleAddToCart = async () => {
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      const cartItem: CartItem = {
        addedAt: new Date().toISOString(),
        product: book,
        quantity: 1,
      };

      if (isAuthenticated) {
        await addToCart({ productId: book._id, quantity: 1 }).unwrap();
      } else {
        dispatch(addToGuestCart(cartItem));
        window.dispatchEvent(new Event("guestCartUpdated"));
      }

      setJustAdded(true);
      toast.success(`Added "${book.title}" to cart`);
      setTimeout(() => setJustAdded(false), 1600);
    } catch {
      toast.error("Failed to add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className={cn(
        "group flex flex-col h-full bg-white rounded-xl border border-slate-200/80 overflow-hidden transition-all duration-200 hover:border-slate-300 hover:shadow-[0_10px_26px_-12px_rgba(11,43,75,0.16)]",
        className
      )}
    >
      {/* Cover Frame */}
      <Link
        to={`/shop/${book.slug}`}
        className={cn(
          "relative block bg-brand-sand/50 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-navy",
          compact ? "p-2.5" : "p-3.5"
        )}
      >
        <BookCover
          src={book.coverImage}
          alt={book.title}
          className={cn(
            "rounded-md bg-transparent shadow-[0_6px_16px_-6px_rgba(11,43,75,0.22)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.02]",
            outOfStock && "opacity-75 grayscale-[25%]"
          )}
        />

        {/* Badges */}
        <div className={cn("absolute flex flex-col gap-1", compact ? "top-2 left-2" : "top-3 left-3")}>
          {discountPct > 0 && !outOfStock && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-brand-amber text-white text-[10px] font-bold tabular-nums shadow-xs">
              -{discountPct}%
            </span>
          )}
          {book.isFeatured && !outOfStock && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-brand-navy text-white text-[9px] font-semibold uppercase tracking-wide shadow-xs">
              Featured
            </span>
          )}
          {outOfStock && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-800/90 text-white text-[10px] font-semibold uppercase tracking-wide shadow-xs">
              Sold Out
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className={cn("flex flex-col flex-1", compact ? "p-3 gap-1.5" : "p-3.5 gap-2")}>
        <div className="space-y-0.5 flex-1">
          {primaryCategory && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-teal truncate">
              {primaryCategory}
            </p>
          )}
          <Link to={`/shop/${book.slug}`} className="block">
            <h3
              className={cn(
                "font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-brand-navy transition-colors",
                compact ? "text-[13px] min-h-[2.25rem]" : "text-sm min-h-[2.45rem]"
              )}
            >
              {book.title}
            </h3>
          </Link>
          <p className="text-[11px] text-slate-500 truncate">
            {book.author?.name || "Unknown Author"}
          </p>
        </div>

        <StarRating
          rating={book.ratingsAverage}
          count={compact ? undefined : book.ratingsCount}
          size="xs"
          showValue
        />

        <div className="pt-0.5 flex items-baseline justify-between gap-1.5">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span
              className={cn(
                "font-bold text-slate-900 tabular-nums",
                compact ? "text-sm" : "text-base"
              )}
            >
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-[11px] text-slate-400 line-through tabular-nums truncate">
                {formatINR(book.price)}
              </span>
            )}
          </div>
          {lowStock && (
            <span className="text-[10px] font-semibold text-amber-700 shrink-0">
              {book.stock} left
            </span>
          )}
        </div>

        <Button
          size="sm"
          disabled={outOfStock || adding}
          onClick={handleAddToCart}
          className={cn(
            "w-full mt-1 font-medium rounded-lg cursor-pointer transition-colors",
            compact ? "h-8 text-[11px]" : "h-9 text-xs",
            justAdded
              ? "bg-emerald-600 hover:bg-emerald-600 text-white"
              : "bg-brand-navy hover:bg-brand-navy-light text-white"
          )}
        >
          {adding ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Adding...
            </>
          ) : justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Added
            </>
          ) : outOfStock ? (
            "Out of Stock"
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Cart
            </>
          )}
        </Button>
      </div>
    </article>
  );
};

export const ProductCardSkeleton = ({ compact = false }: { compact?: boolean }) => (
  <div className="flex flex-col bg-white rounded-xl border border-slate-200/80 overflow-hidden">
    <div className={cn("bg-brand-sand/50", compact ? "p-2.5" : "p-3.5")}>
      <div className="aspect-[2/3] w-full rounded-md bg-slate-200/75 animate-pulse" />
    </div>
    <div className={cn("space-y-2", compact ? "p-3" : "p-3.5")}>
      <div className="h-2.5 w-14 rounded bg-slate-200 animate-pulse" />
      <div className="h-3.5 w-full rounded bg-slate-200 animate-pulse" />
      <div className="h-3.5 w-3/4 rounded bg-slate-200 animate-pulse" />
      <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
      <div className="h-4 w-16 rounded bg-slate-200 animate-pulse" />
      <div className={cn("w-full rounded-lg bg-slate-200 animate-pulse", compact ? "h-8" : "h-9")} />
    </div>
  </div>
);

export const ProductListCard = ({ book }: { book: Book }) => {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const [addToCart] = useAddToCartMutation();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const discountPct = getDiscountPercent(book.price, book.discountPrice);
  const effectivePrice =
    book.discountPrice && book.discountPrice > 0 && book.discountPrice < book.price
      ? book.discountPrice
      : book.price;
  const savings = book.price - effectivePrice;
  const outOfStock = typeof book.stock === "number" && book.stock <= 0;
  const lowStock = !outOfStock && typeof book.stock === "number" && book.stock <= 5;
  const primaryCategory = book.categories?.[0]?.name;

  const handleAddToCart = async () => {
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      const cartItem: CartItem = {
        addedAt: new Date().toISOString(),
        product: book,
        quantity: 1,
      };
      if (isAuthenticated) {
        await addToCart({ productId: book._id, quantity: 1 }).unwrap();
      } else {
        dispatch(addToGuestCart(cartItem));
        window.dispatchEvent(new Event("guestCartUpdated"));
      }
      setJustAdded(true);
      toast.success(`Added "${book.title}" to cart`);
      setTimeout(() => setJustAdded(false), 1600);
    } catch {
      toast.error("Failed to add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col sm:flex-row gap-4 sm:gap-5 p-4 bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_10px_26px_-14px_rgba(11,43,75,0.16)] transition-all">
      {/* Cover */}
      <Link
        to={`/shop/${book.slug}`}
        className="relative w-28 sm:w-32 shrink-0 rounded-lg overflow-hidden bg-brand-sand/50 p-1.5 self-center sm:self-start"
      >
        <BookCover
          src={book.coverImage}
          alt={book.title}
          className={cn(
            "rounded-md bg-transparent shadow-sm transition-transform duration-300 group-hover:scale-[1.03]",
            outOfStock && "opacity-75 grayscale-[25%]"
          )}
        />
        {outOfStock && (
          <span className="absolute top-2.5 left-2.5 px-1.5 py-0.5 rounded bg-slate-800/90 text-white text-[9px] font-semibold uppercase">
            Sold Out
          </span>
        )}
        {!outOfStock && discountPct > 0 && (
          <span className="absolute top-2.5 left-2.5 px-1.5 py-0.5 rounded bg-brand-amber text-white text-[10px] font-bold tabular-nums">
            -{discountPct}%
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {primaryCategory && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-teal">
              {primaryCategory}
            </span>
          )}
          {book.isFeatured && !outOfStock && (
            <span className="text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-brand-navy text-white">
              Featured
            </span>
          )}
        </div>

        <div>
          <Link to={`/shop/${book.slug}`}>
            <h3 className="font-serif-display text-lg sm:text-xl font-semibold text-slate-900 group-hover:text-brand-navy transition-colors line-clamp-2 leading-snug">
              {book.title}
            </h3>
          </Link>
          <p className="text-xs text-slate-500 mt-0.5">
            by <span className="font-medium text-slate-700">{book.author?.name || "Unknown Author"}</span>
            {book.publisher && <span> · {book.publisher}</span>}
          </p>
        </div>

        <StarRating
          rating={book.ratingsAverage}
          count={book.ratingsCount}
          size="xs"
          showValue
        />

        {book.description && (
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 max-w-2xl">
            {book.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-0.5">
          {book.edition && <span>{book.edition}</span>}
          {book.language && <span>· {book.language}</span>}
          {book.pages ? <span>· {book.pages} pages</span> : null}
          {book.ISBN && (
            <span className="font-mono text-[10px] text-slate-400">
              · ISBN {book.ISBN}
            </span>
          )}
        </div>
      </div>

      {/* Right Buy Column */}
      <div className="sm:w-44 shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-100 sm:pl-5">
        <div className="sm:text-right space-y-0.5">
          <div className="flex items-baseline sm:justify-end gap-2">
            <span className="text-xl font-bold text-slate-900 tabular-nums">
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatINR(book.price)}
              </span>
            )}
          </div>
          {discountPct > 0 && (
            <p className="text-[11px] font-medium text-emerald-700 tabular-nums">
              Save {formatINR(savings)} ({discountPct}%)
            </p>
          )}
          <p className="text-[11px] text-slate-500">
            {outOfStock
              ? "Currently unavailable"
              : lowStock
              ? `Only ${book.stock} left in stock`
              : effectivePrice >= 500
              ? "Free shipping eligible"
              : "In stock · Fast dispatch"}
          </p>
        </div>

        <div className="flex flex-col gap-2 w-36 sm:w-full shrink-0">
          <Button
            size="sm"
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
            className={cn(
              "w-full h-9 text-xs font-medium rounded-lg cursor-pointer",
              justAdded
                ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                : "bg-brand-navy hover:bg-brand-navy-light text-white"
            )}
          >
            {adding ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Added
              </>
            ) : outOfStock ? (
              "Out of Stock"
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Cart
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            asChild
            className="w-full h-8 text-xs border-slate-200 hidden sm:inline-flex"
          >
            <Link to={`/shop/${book.slug}`}>View Details</Link>
          </Button>
        </div>
      </div>
    </article>
  );
};

export const ProductListCardSkeleton = () => (
  <div className="flex flex-col sm:flex-row gap-5 p-4 bg-white rounded-xl border border-slate-200/80">
    <div className="w-28 sm:w-32 aspect-[2/3] rounded-lg bg-slate-200/75 animate-pulse shrink-0 self-center sm:self-start" />
    <div className="flex-1 space-y-2.5 py-1">
      <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
      <div className="h-5 w-2/3 rounded bg-slate-200 animate-pulse" />
      <div className="h-3.5 w-1/3 rounded bg-slate-200 animate-pulse" />
      <div className="h-3 w-28 rounded bg-slate-200 animate-pulse" />
      <div className="h-3 w-full max-w-lg rounded bg-slate-200 animate-pulse" />
      <div className="h-3 w-5/6 max-w-md rounded bg-slate-200 animate-pulse" />
    </div>
    <div className="sm:w-44 shrink-0 flex flex-col justify-center gap-2 sm:pl-5 sm:border-l border-slate-100">
      <div className="h-6 w-20 sm:ml-auto rounded bg-slate-200 animate-pulse" />
      <div className="h-9 w-full rounded-lg bg-slate-200 animate-pulse" />
      <div className="h-8 w-full rounded-lg bg-slate-100 animate-pulse hidden sm:block" />
    </div>
  </div>
);

export default ProductCard;
