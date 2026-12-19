import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useGetBookQuery, useGetBooksQuery } from "@/services/book.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ShoppingBag,
  Zap,
  ChevronRight,
  Truck,
  ShieldCheck,
  RefreshCcw,
  Plus,
  Minus,
  Check,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Eye,
  ShoppingCart,
  Copy,
  Share2,
  Tag,
  Clock,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Category } from "@/types/category";
import type { CartItem } from "@/types/cart";
import { useAuth } from "@/hooks/useAuth";
import type { Book } from "@/types/book";
import { useAddToCartMutation } from "@/services/cart.service";
import { useDispatch } from "react-redux";
import { addToCart as addToGuestCart } from "@/features/cartSlice";
import toast from "react-hot-toast";
import { BookCover } from "@/components/shared/BookCover";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import { StarRating } from "@/components/shared/StarRating";
import { BookReviewsSection } from "@/components/reviews/BookReviewsSection";
import ProductCard, { ProductCardSkeleton } from "@/components/shop/ProductCard";
import { formatINR, getDiscountPercent } from "@/lib/format";
import {
  addRecentlyViewed,
  clearRecentlyViewed,
  getRecentlyViewed,
} from "@/lib/recentlyViewed";

const BookDetailsPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const [addToCart] = useAddToCartMutation();

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [recentBooks, setRecentBooks] = useState<Book[]>([]);

  const { data, isLoading, error } = useGetBookQuery(slug || "", {
    skip: !slug,
  });
  const book: Book | undefined = data?.book;

  const primaryCategoryId = book?.categories?.[0]?._id;
  const primaryCategoryName = book?.categories?.[0]?.name;

  // Fetch similar books in the same primary category
  const { data: similarData, isLoading: loadingSimilar } = useGetBooksQuery(
    {
      category: primaryCategoryId || "all",
      limit: 8,
      page: 1,
      price: 100000,
      rating: 0,
    },
    { skip: !book }
  );

  // Fetch more books by the same author (if available)
  const { data: authorBooksData } = useGetBooksQuery(
    {
      author: book?.author?._id || "all",
      limit: 6,
      page: 1,
      price: 100000,
      rating: 0,
    },
    { skip: !book?.author?._id }
  );

  const similarBooks = useMemo(() => {
    const list = (similarData?.books ?? []).filter(
      (b) => typeof b.stock !== "number" || b.stock > 0
    );
    return list.filter((b) => b._id !== book?._id).slice(0, 5);
  }, [similarData, book?._id]);

  const sameAuthorBooks = useMemo(() => {
    const list = (authorBooksData?.books ?? []).filter(
      (b) => typeof b.stock !== "number" || b.stock > 0
    );
    return list.filter((b) => b._id !== book?._id).slice(0, 5);
  }, [authorBooksData, book?._id]);

  const galleryImages = useMemo(() => {
    if (!book) return [];
    const list = [book.coverImage, ...(book.images || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [book]);

  // Reset UI state when navigating between books
  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setJustAdded(false);
  }, [slug]);

  // Persist & read Recently Viewed history
  useEffect(() => {
    if (!book?._id) return;
    const previous = getRecentlyViewed().filter((b) => b._id !== book._id);
    setRecentBooks(previous.slice(0, 5));
    addRecentlyViewed(book);
  }, [book]);

  const handleClearRecent = () => {
    clearRecentlyViewed();
    setRecentBooks([]);
    toast.success("Recently viewed history cleared");
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: book?.title,
          text: `Check out "${book?.title}" on Book Store`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Book link copied to clipboard");
      }
    } catch {
      // user dismissed share sheet
    }
  };

  const handleCopyISBN = async () => {
    if (!book?.ISBN) return;
    try {
      await navigator.clipboard.writeText(book.ISBN);
      toast.success(`ISBN ${book.ISBN} copied`);
    } catch {
      toast.error("Could not copy ISBN");
    }
  };

  if (!slug || (!isLoading && (error || !book))) {
    return (
      <section className="min-h-[70vh] pt-28 flex flex-col items-center justify-center px-4 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <BookOpen className="w-7 h-7" />
        </div>
        <h1 className="font-serif-display text-2xl font-semibold text-brand-navy">
          Book not found
        </h1>
        <p className="text-sm text-slate-600 max-w-sm">
          This title may have been removed or the link is no longer valid.
        </p>
        <Button
          asChild
          className="bg-brand-navy hover:bg-brand-navy-light text-white"
        >
          <Link to="/shop">
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </Link>
        </Button>
      </section>
    );
  }

  if (isLoading || !book) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        <Skeleton className="h-4 w-56 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-12 w-full max-w-md" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </section>
    );
  }

  const discountPct = getDiscountPercent(book.price, book.discountPrice);
  const effectivePrice =
    book.discountPrice && book.discountPrice > 0 && book.discountPrice < book.price
      ? book.discountPrice
      : book.price;
  const savings = book.price - effectivePrice;
  const outOfStock = book.stock <= 0;
  const maxQty = Math.max(1, book.stock);

  const handleAddToCart = async () => {
    if (outOfStock) return;
    setAdding(true);
    try {
      const cartItem: CartItem = {
        addedAt: new Date().toISOString(),
        product: book,
        quantity,
      };
      if (isAuthenticated) {
        await addToCart({ productId: book._id, quantity }).unwrap();
      } else {
        dispatch(addToGuestCart(cartItem));
        window.dispatchEvent(new Event("guestCartUpdated"));
      }
      setJustAdded(true);
      toast.success(`Added ${quantity} × "${book.title}" to cart`);
      setTimeout(() => setJustAdded(false), 1800);
    } catch {
      toast.error("Failed to add to cart.");
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (outOfStock) return;
    if (!isAuthenticated) {
      localStorage.setItem("redirectAfterLogin", "/cart");
      toast.error("Please sign in to proceed with express checkout.");
      navigate("/login");
      return;
    }
    setBuying(true);
    try {
      await addToCart({ productId: book._id, quantity }).unwrap();
      navigate("/cart");
    } catch {
      toast.error("Unable to start checkout. Please try again.");
    } finally {
      setBuying(false);
    }
  };

  const formatDate = (date?: string) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : undefined;

  const authorName = book.author?.name || "Unknown Author";

  // Comprehensive specification table covering all book schema parameters
  const specRows: { label: string; value: string; mono?: boolean; copyable?: boolean }[] = [
    { label: "Title", value: book.title },
    { label: "Author", value: authorName },
    { label: "Publisher", value: book.publisher || "—" },
    { label: "ISBN", value: book.ISBN || "—", mono: true, copyable: Boolean(book.ISBN) },
    { label: "Edition", value: book.edition || "Standard Edition" },
    { label: "Language", value: book.language || "English" },
    { label: "Pages", value: book.pages ? `${book.pages.toLocaleString("en-IN")} pages` : "—" },
    { label: "Published Date", value: formatDate(book.publishedDate) || "—" },
    {
      label: "Categories",
      value: book.categories?.map((c) => c.name).join(", ") || "—",
    },
    {
      label: "List Price (MRP)",
      value: formatINR(book.price),
      mono: true,
    },
    {
      label: "Selling Price",
      value: discountPct > 0 ? `${formatINR(effectivePrice)} (-${discountPct}%)` : formatINR(effectivePrice),
      mono: true,
    },
    {
      label: "Availability",
      value: outOfStock ? "Out of Stock" : `${book.stock} units in stock`,
    },
    {
      label: "Average Rating",
      value: `${(book.ratingsAverage || 0).toFixed(1)} / 5 (${(book.ratingsCount || 0).toLocaleString("en-IN")} ratings)`,
    },
    {
      label: "Featured Title",
      value: book.isFeatured ? "Yes — Editor's Pick" : "Standard Catalog",
    },
    {
      label: "Catalog Slug",
      value: book.slug || "—",
      mono: true,
    },
    {
      label: "Last Updated",
      value: formatDate(book.updatedAt || book.createdAt) || "—",
    },
  ];

  const viewsCount = book.meta?.views ?? 0;
  const purchasesCount = book.meta?.purchases ?? 0;

  return (
    <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Top Breadcrumb + Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
          >
            <Link to="/" className="hover:text-brand-navy transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/shop" className="hover:text-brand-navy transition-colors">
              Shop
            </Link>
            {primaryCategoryId && primaryCategoryName && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <Link
                  to={`/shop?category=${primaryCategoryId}`}
                  className="hover:text-brand-navy transition-colors"
                >
                  {primaryCategoryName}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-medium truncate max-w-[240px]">
              {book.title}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            {book.ISBN && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyISBN}
                className="h-8 text-xs bg-white border-slate-200 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy ISBN
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="h-8 text-xs bg-white border-slate-200 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </Button>
          </div>
        </div>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Cover Showcase + Multi-Image Gallery */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div className="relative bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-xs">
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-md bg-brand-amber text-white text-xs font-semibold tabular-nums shadow-xs">
                  -{discountPct}% OFF
                </span>
              )}
              <BookCover
                key={galleryImages[selectedImageIdx] || book.coverImage}
                src={galleryImages[selectedImageIdx] || book.coverImage}
                alt={book.title}
                className="max-w-xs mx-auto rounded-lg bg-transparent shadow-[0_20px_45px_-18px_rgba(11,43,75,0.3)]"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="space-y-2">
                <div
                  className="grid grid-cols-4 gap-3"
                  role="tablist"
                  aria-label="Book images gallery"
                >
                  {galleryImages.map((imgUrl, idx) => {
                    const isActive = idx === selectedImageIdx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View image ${idx + 1} of ${galleryImages.length}`}
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`rounded-xl overflow-hidden bg-white border-2 p-1 transition-all cursor-pointer ${
                          isActive
                            ? "border-brand-navy shadow-sm"
                            : "border-slate-200/80 hover:border-slate-300 opacity-80 hover:opacity-100"
                        }`}
                      >
                        <BookCover
                          src={imgUrl}
                          alt={`${book.title} preview ${idx + 1}`}
                          aspect="square"
                          className="rounded-lg bg-brand-sand/40"
                          imgClassName="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-400 text-center tabular-nums">
                  Image {selectedImageIdx + 1} of {galleryImages.length}
                </p>
              </div>
            )}
          </div>

          {/* Right Column: Buy Box + Full Parameters + Author */}
          <div className="lg:col-span-7 space-y-6">
            {/* Buy Box */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              {/* Categories & Featured */}
              <div className="flex flex-wrap items-center gap-2">
                {book.isFeatured && (
                  <Badge className="bg-brand-navy text-white hover:bg-brand-navy gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Editor's Pick
                  </Badge>
                )}
                {book.categories?.map((cat: Category) => (
                  <Link key={cat._id} to={`/shop?category=${cat._id}`}>
                    <Badge
                      variant="secondary"
                      className="bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      {cat.name}
                    </Badge>
                  </Link>
                ))}
              </div>

              {/* Title & Author */}
              <div className="space-y-2">
                <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy leading-tight">
                  {book.title}
                </h1>
                <p className="text-base text-slate-600">
                  by{" "}
                  <Link
                    to={book.author?._id ? `/authors/${book.author._id}` : "/authors"}
                    className="font-medium text-slate-900 hover:text-brand-navy underline underline-offset-4 decoration-slate-300"
                  >
                    {authorName}
                  </Link>
                  {book.edition && (
                    <span className="text-slate-400"> · {book.edition}</span>
                  )}
                </p>
              </div>

              {/* Rating + Stock + Engagement */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a
                  href="#reviews"
                  className="hover:opacity-80 transition-opacity"
                  title="Jump to ratings & discussion"
                >
                  <StarRating
                    rating={book.ratingsAverage}
                    count={book.ratingsCount}
                    size="md"
                    showValue
                  />
                </a>
                <Separator orientation="vertical" className="h-4 hidden sm:block" />
                <span
                  className={`text-xs font-semibold ${
                    outOfStock
                      ? "text-red-600"
                      : book.stock <= 5
                      ? "text-amber-700"
                      : "text-emerald-700"
                  }`}
                >
                  {outOfStock
                    ? "Out of stock"
                    : book.stock <= 5
                    ? `Low stock (${book.stock} left)`
                    : `In stock (${book.stock} available)`}
                </span>
              </div>

              {/* Quick Engagement Metrics */}
              <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <div>
                  <p className="text-sm font-bold text-slate-900 tabular-nums inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    {viewsCount.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-500">Views</p>
                </div>
                <div className="border-x border-slate-200/80">
                  <p className="text-sm font-bold text-slate-900 tabular-nums inline-flex items-center gap-1">
                    <ShoppingCart className="w-3.5 h-3.5 text-slate-400" />
                    {purchasesCount.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-500">Sold</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {(book.ratingsCount || 0).toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-500">Ratings</p>
                </div>
              </div>

              <Separator />

              {/* Pricing */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-bold text-slate-900 tabular-nums">
                    {formatINR(effectivePrice)}
                  </span>
                  {discountPct > 0 && (
                    <>
                      <span className="text-lg text-slate-400 line-through tabular-nums">
                        {formatINR(book.price)}
                      </span>
                      <Badge className="bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-100">
                        Save {discountPct}% ({formatINR(savings)})
                      </Badge>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Inclusive of all taxes. Free standard shipping on orders over ₹500.
                </p>
              </div>

              {/* Quantity & Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                {!outOfStock && (
                  <div
                    className="inline-flex items-center justify-between border border-slate-200 rounded-lg bg-slate-50 h-11 px-1 w-full sm:w-32 shrink-0"
                    role="group"
                    aria-label="Quantity selector"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-white disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold tabular-nums text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      disabled={quantity >= maxQty}
                      aria-label="Increase quantity"
                      className="w-9 h-9 rounded-md flex items-center justify-center text-slate-700 hover:bg-white disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <Button
                  size="lg"
                  disabled={outOfStock || adding}
                  onClick={handleAddToCart}
                  className={`flex-1 h-11 font-medium cursor-pointer ${
                    justAdded
                      ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                      : "bg-brand-navy hover:bg-brand-navy-light text-white"
                  }`}
                >
                  {adding ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : justAdded ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <ShoppingBag className="w-4 h-4" />
                  )}
                  {justAdded ? "Added to Cart" : "Add to Cart"}
                </Button>

                <Button
                  size="lg"
                  disabled={outOfStock || buying}
                  onClick={handleBuyNow}
                  className="flex-1 h-11 font-medium bg-brand-amber hover:bg-brand-amber-hover text-white cursor-pointer"
                >
                  {buying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                  Buy Now
                </Button>
              </div>

              {/* Service Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {[
                  { icon: Truck, label: "Fast Delivery", sub: "2–5 business days" },
                  { icon: RefreshCcw, label: "30-Day Returns", sub: "Easy replacements" },
                  { icon: ShieldCheck, label: "Secure Payment", sub: "Stripe encrypted" },
                ].map(({ icon: Icon, label, sub }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <Icon className="w-4 h-4 text-brand-navy shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{label}</p>
                      <p className="text-[11px] text-slate-500">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description, Tags & Complete Specifications */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-slate-900">
                  About this book
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {book.description || "No description provided for this edition."}
                </p>
              </div>

              {book.tags && book.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
                    <Tag className="w-3.5 h-3.5" />
                    Tags:
                  </span>
                  {book.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/shop?search=${encodeURIComponent(tag)}`}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:border-brand-navy hover:text-brand-navy transition-colors"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              <Separator />

              <div className="space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Complete Book Details & Specifications
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-start justify-between gap-4 py-2.5 border-b border-slate-100"
                    >
                      <dt className="text-slate-500 shrink-0">{row.label}</dt>
                      <dd
                        className={`font-medium text-slate-900 text-right break-words ${
                          row.mono ? "font-mono text-xs pt-0.5 tabular-nums" : ""
                        }`}
                      >
                        {row.copyable ? (
                          <button
                            type="button"
                            onClick={handleCopyISBN}
                            className="inline-flex items-center gap-1.5 hover:text-brand-navy cursor-pointer"
                            title="Copy ISBN"
                          >
                            {row.value}
                            <Copy className="w-3 h-3 text-slate-400" />
                          </button>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* About the Author */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row items-start gap-5">
              <Link
                to={book.author?._id ? `/authors/${book.author._id}` : "/authors"}
                className="shrink-0"
              >
                <AuthorAvatar
                  src={book.author?.image}
                  name={authorName}
                  aspect="portrait"
                  size="md"
                  className="w-20 sm:w-24 rounded-xl ring-1 ring-slate-200 shadow-xs hover:ring-brand-navy/40 transition-all"
                />
              </Link>
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-amber">
                    About the Author
                  </p>
                  {book.author?.nationality && (
                    <span className="text-[11px] text-slate-500">
                      · {book.author.nationality}
                    </span>
                  )}
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-brand-navy">
                  {book.author?._id ? (
                    <Link
                      to={`/authors/${book.author._id}`}
                      className="hover:underline underline-offset-4"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    authorName
                  )}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {book.author?.bio ||
                    book.author?.fullBio ||
                    `${authorName} is a featured author in the Book Store catalog.`}
                </p>
                {book.author?.genres && book.author.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {book.author.genres.slice(0, 3).map((g) => (
                      <Badge
                        key={g}
                        variant="secondary"
                        className="bg-slate-100 text-slate-700 text-[10px] font-medium"
                      >
                        {g}
                      </Badge>
                    ))}
                  </div>
                )}
                {book.author?._id && (
                  <div className="flex flex-wrap items-center gap-4 pt-1.5">
                    <Link
                      to={`/authors/${book.author._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy hover:text-brand-amber transition-colors"
                    >
                      View full author profile
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={`/shop?author=${book.author._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-brand-navy transition-colors"
                    >
                      Shop all books
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Ratings, Reviews & Discussion */}
        <BookReviewsSection
          bookId={book._id}
          bookTitle={book.title}
          initialAverage={book.ratingsAverage}
          initialCount={book.ratingsCount}
        />

        {/* More by this Author */}
        {sameAuthorBooks.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
                  More by {authorName}
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Explore other titles from the same author
                </p>
              </div>
              {book.author?._id && (
                <Button variant="outline" size="sm" asChild className="bg-white self-start sm:self-auto">
                  <Link to={`/shop?author=${book.author._id}`}>
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {sameAuthorBooks.map((item) => (
                <ProductCard key={item._id} book={item} />
              ))}
            </div>
          </section>
        )}

        {/* Similar Books */}
        <section className="space-y-6 pt-6 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
                Similar Books
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {primaryCategoryName
                  ? `Curated recommendations in ${primaryCategoryName}`
                  : "More titles readers frequently explore next"}
              </p>
            </div>
            <Button variant="outline" size="sm" asChild className="bg-white self-start sm:self-auto">
              <Link
                to={
                  primaryCategoryId
                    ? `/shop?category=${primaryCategoryId}`
                    : "/shop"
                }
              >
                Explore more
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>

          {loadingSimilar ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : similarBooks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white py-10 px-6 text-center text-sm text-slate-500">
              No similar books found in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {similarBooks.map((item) => (
                <ProductCard key={item._id} book={item} />
              ))}
            </div>
          )}
        </section>

        {/* Recently Viewed Books */}
        {recentBooks.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy inline-flex items-center gap-2.5">
                  <Clock className="w-6 h-6 text-brand-amber" />
                  Recently Viewed
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Pick up right where you left off
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearRecent}
                className="self-start sm:self-auto text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear history
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {recentBooks.map((item) => (
                <ProductCard key={item._id} book={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default BookDetailsPage;
