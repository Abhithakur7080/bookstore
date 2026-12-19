import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard, { ProductCardSkeleton } from "@/components/shop/ProductCard";
import { BookCover } from "@/components/shared/BookCover";
import { StarRating } from "@/components/shared/StarRating";
import type { Book } from "@/types/book";
import { useGetBooksQuery } from "@/services/book.service";
import {
  clearRecentlyViewed,
  getRecentlyViewed,
  subscribeRecentlyViewed,
} from "@/lib/recentlyViewed";
import { formatINR, getDiscountPercent } from "@/lib/format";
import toast from "react-hot-toast";

const RecentlyViewedSection = () => {
  const [recentBooks, setRecentBooks] = useState<Book[]>(() =>
    getRecentlyViewed().slice(0, 5)
  );

  useEffect(() => {
    const sync = () => setRecentBooks(getRecentlyViewed().slice(0, 5));
    sync();
    return subscribeRecentlyViewed(sync);
  }, []);

  const anchorBook = recentBooks[0];
  const primaryCategoryId = anchorBook?.categories?.[0]?._id;
  const primaryCategoryName = anchorBook?.categories?.[0]?.name;

  // Fetch complementary recommendations whenever the user has fewer than 5 recent items
  const needsRecs = recentBooks.length > 0 && recentBooks.length < 5;
  const { data: recsData, isLoading: loadingRecs } = useGetBooksQuery(
    {
      category: primaryCategoryId || "all",
      limit: 8,
      page: 1,
      price: 100000,
      rating: 0,
    },
    { skip: !needsRecs }
  );

  const recommendedBooks = useMemo(() => {
    if (!needsRecs) return [];
    const seen = new Set(recentBooks.map((b) => b._id));
    const list = (recsData?.books ?? []).filter(
      (b) => typeof b.stock !== "number" || b.stock > 0
    );
    return list.filter((b) => !seen.has(b._id));
  }, [needsRecs, recsData, recentBooks]);

  if (recentBooks.length === 0) return null;

  const handleClear = () => {
    clearRecentlyViewed();
    toast.success("Recently visited history cleared");
  };

  // Spotlight layout when only 1 book has been visited (zero blank space!)
  if (recentBooks.length === 1 && anchorBook) {
    const discountPct = getDiscountPercent(
      anchorBook.price,
      anchorBook.discountPrice
    );
    const effectivePrice =
      anchorBook.discountPrice &&
      anchorBook.discountPrice > 0 &&
      anchorBook.discountPrice < anchorBook.price
        ? anchorBook.discountPrice
        : anchorBook.price;
    const spotlightRecs = recommendedBooks.slice(0, 3);

    return (
      <section
        aria-label="Recently visited books"
        className="py-12 lg:py-14 bg-white border-b border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy inline-flex items-center gap-2.5">
                <Clock className="w-6 h-6 text-brand-amber shrink-0" />
                Pick Up Where You Left Off
              </h2>
              <p className="text-sm text-slate-600">
                Your last viewed book and similar titles curated for you
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="self-start sm:self-auto text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear history
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Featured Recently Visited Spotlight Card */}
            <div className="lg:col-span-5 bg-brand-paper border border-slate-200/80 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="flex gap-5 items-start">
                <Link
                  to={`/shop/${anchorBook.slug}`}
                  className="relative w-28 sm:w-32 shrink-0 rounded-xl overflow-hidden bg-white p-1.5 border border-slate-200/70 shadow-sm"
                >
                  {discountPct > 0 && (
                    <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded bg-brand-amber text-white text-[10px] font-bold tabular-nums">
                      -{discountPct}%
                    </span>
                  )}
                  <BookCover
                    src={anchorBook.coverImage}
                    alt={anchorBook.title}
                    className="rounded-lg bg-transparent"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-2">
                  <Badge className="bg-brand-navy text-white hover:bg-brand-navy text-[10px] uppercase tracking-wider">
                    Last Viewed
                  </Badge>
                  <Link to={`/shop/${anchorBook.slug}`} className="block">
                    <h3 className="font-serif-display text-xl font-semibold text-brand-navy leading-snug line-clamp-2 hover:text-brand-amber transition-colors">
                      {anchorBook.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-500">
                    by {anchorBook.author?.name || "Unknown Author"}
                  </p>
                  <StarRating
                    rating={anchorBook.ratingsAverage}
                    count={anchorBook.ratingsCount}
                    size="xs"
                    showValue
                  />
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-xl font-bold text-slate-900 tabular-nums">
                      {formatINR(effectivePrice)}
                    </span>
                    {discountPct > 0 && (
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        {formatINR(anchorBook.price)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {anchorBook.description && (
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 border-t border-slate-200/70 pt-4">
                  {anchorBook.description}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button
                  asChild
                  className="flex-1 bg-brand-navy hover:bg-brand-navy-light text-white h-9 text-xs"
                >
                  <Link to={`/shop/${anchorBook.slug}`}>
                    Continue Viewing
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
                {primaryCategoryId && (
                  <Button
                    variant="outline"
                    asChild
                    className="h-9 text-xs bg-white border-slate-300"
                  >
                    <Link to={`/shop?category=${primaryCategoryId}`}>
                      More in {primaryCategoryName}
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Right Inspired-by-Your-Visit 3-Card Shelf */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-amber" />
                  Inspired by {anchorBook.title}
                </p>
                {primaryCategoryId && (
                  <Link
                    to={`/shop?category=${primaryCategoryId}`}
                    className="text-xs font-medium text-brand-navy hover:text-brand-amber transition-colors"
                  >
                    See all →
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1">
                {loadingRecs
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <ProductCardSkeleton key={i} />
                    ))
                  : spotlightRecs.map((book) => (
                      <ProductCard key={book._id} book={book} />
                    ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Balanced 5-slot row for 2+ visited books (auto-fills remaining slots with category picks)
  const fillerCount = Math.max(0, 5 - recentBooks.length);
  const fillerBooks = recommendedBooks.slice(0, fillerCount);

  return (
    <section
      aria-label="Recently visited books"
      className="py-12 lg:py-14 bg-white border-b border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy inline-flex items-center gap-2.5">
              <Clock className="w-6 h-6 text-brand-amber shrink-0" />
              Recently Visited
            </h2>
            <p className="text-sm text-slate-600">
              {fillerBooks.length > 0 && primaryCategoryName
                ? `Your history plus handpicked recommendations in ${primaryCategoryName}`
                : "Pick up right where you left off"}
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="self-start sm:self-auto text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear history
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {recentBooks.map((book) => (
            <ProductCard key={`recent-${book._id}`} book={book} />
          ))}
          {fillerBooks.map((book) => (
            <div key={`rec-${book._id}`} className="relative flex flex-col">
              <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs border border-slate-200 text-[10px] font-semibold text-brand-navy shadow-xs">
                <Sparkles className="w-2.5 h-2.5 text-brand-amber" />
                For You
              </span>
              <ProductCard book={book} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecentlyViewedSection;
