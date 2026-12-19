import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  SlidersHorizontal,
  X,
  ChevronRight,
  LayoutGrid,
  Grid3x3,
  List,
  Clock,
  Sparkles,
} from "lucide-react";
import SidebarFilters from "@/components/shop/SidebarFilters";
import ProductGrid from "@/components/shop/ProductGrid";
import { BookCover } from "@/components/shared/BookCover";
import { useGetBooksQuery } from "@/services/book.service";
import { useGetCategoriesQuery } from "@/services/category.service";
import { useGetAuthorsQuery } from "@/services/author.service";
import {
  getRecentlyViewed,
  subscribeRecentlyViewed,
} from "@/lib/recentlyViewed";
import { formatINR } from "@/lib/format";
import type { Book, BookListParams } from "@/types/book";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;
const DEFAULT_MAX_PRICE = 2000;

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") || "";

  const [category, setCategory] = useState<string>(
    searchParams.get("category") || "all"
  );
  const [author, setAuthor] = useState<string>(
    searchParams.get("author") || "all"
  );
  const [price, setPrice] = useState<number>(
    Number(searchParams.get("price") || String(DEFAULT_MAX_PRICE))
  );
  const [rating, setRating] = useState<string>(
    searchParams.get("rating") || "0"
  );
  const [page, setPage] = useState<number>(
    Number(searchParams.get("page") || "1")
  );
  const [sort, setSort] = useState<string>(searchParams.get("sort") || "");
  const [isFeatured, setIsFeatured] = useState<boolean>(
    searchParams.get("isFeatured") === "true"
  );
  const [density, setDensity] = useState<"compact" | "comfortable" | "list">("compact");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [recentBooks, setRecentBooks] = useState<Book[]>(() =>
    getRecentlyViewed().slice(0, 6)
  );

  useEffect(() => {
    const sync = () => setRecentBooks(getRecentlyViewed().slice(0, 6));
    return subscribeRecentlyViewed(sync);
  }, []);

  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: authorsData } = useGetAuthorsQuery();
  const categories = categoriesData?.categories ?? [];
  const authors = authorsData?.authors ?? [];

  const clearSearchQuery = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("search");
    next.delete("page");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const params = new URLSearchParams();
    const currentSearch = searchParams.get("search") || "";
    if (currentSearch.trim()) params.set("search", currentSearch.trim());
    if (category !== "all") params.set("category", category);
    if (author !== "all") params.set("author", author);
    if (rating !== "0") params.set("rating", rating);
    if (price !== DEFAULT_MAX_PRICE) params.set("price", String(price));
    if (page > 1) params.set("page", String(page));
    if (sort) params.set("sort", sort);
    if (isFeatured) params.set("isFeatured", "true");

    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [
    category,
    author,
    price,
    rating,
    page,
    sort,
    isFeatured,
    searchParams,
    setSearchParams,
  ]);

  const queryParams: BookListParams = {
    page,
    limit: PAGE_SIZE,
    search: query.trim() || undefined,
    category,
    author,
    price,
    rating,
    ...(sort ? { sort } : {}),
    ...(isFeatured ? { isFeatured: true } : {}),
  };

  const { data, isLoading, isFetching } = useGetBooksQuery(queryParams);
  const books = data?.books ?? [];
  const total = data?.total ?? books.length;

  const hasActiveFilters = useMemo(
    () =>
      Boolean(query.trim()) ||
      category !== "all" ||
      author !== "all" ||
      rating !== "0" ||
      price !== DEFAULT_MAX_PRICE ||
      isFeatured ||
      Boolean(sort),
    [query, category, author, rating, price, isFeatured, sort]
  );

  const activeCategoryName = categories.find((c) => c._id === category)?.name;
  const activeAuthorName = authors.find((a) => a._id === author)?.name;

  const handleResetFilters = () => {
    setCategory("all");
    setAuthor("all");
    setPrice(DEFAULT_MAX_PRICE);
    setRating("0");
    setSort("");
    setIsFeatured(false);
    setPage(1);
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (author !== "all" ? 1 : 0) +
    (rating !== "0" ? 1 : 0) +
    (price !== DEFAULT_MAX_PRICE ? 1 : 0) +
    (isFeatured ? 1 : 0);

  const startIdx = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(page * PAGE_SIZE, total);

  // One-click Amazon/Flipkart-style merchandising pills
  const quickPills = [
    {
      label: "All Books",
      active: !hasActiveFilters,
      onClick: handleResetFilters,
    },
    {
      label: "Featured",
      active: isFeatured,
      onClick: () => {
        setIsFeatured((v) => !v);
        setPage(1);
      },
    },
    {
      label: "Top Rated 4★+",
      active: rating === "4",
      onClick: () => {
        setRating((r) => (r === "4" ? "0" : "4"));
        setPage(1);
      },
    },
    {
      label: "Under ₹399",
      active: price === 400,
      onClick: () => {
        setPrice((p) => (p === 400 ? DEFAULT_MAX_PRICE : 400));
        setPage(1);
      },
    },
    {
      label: "Under ₹599",
      active: price === 600,
      onClick: () => {
        setPrice((p) => (p === 600 ? DEFAULT_MAX_PRICE : 600));
        setPage(1);
      },
    },
    {
      label: "Bestsellers",
      active: sort === "popular",
      onClick: () => {
        setSort((s) => (s === "popular" ? "" : "popular"));
        setPage(1);
      },
    },
    {
      label: "Newest",
      active: sort === "publishedDate_desc",
      onClick: () => {
        setSort((s) => (s === "publishedDate_desc" ? "" : "publishedDate_desc"));
        setPage(1);
      },
    },
  ];

  return (
    <div className="min-h-screen bg-brand-paper pt-24 pb-16">
      {/* Compact Catalog Header Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-[11px] text-slate-500"
              >
                <Link to="/" className="hover:text-brand-navy transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3 h-3 text-slate-400" />
                <span className="text-slate-800 font-medium">Catalog</span>
                {activeCategoryName && (
                  <>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span className="text-brand-navy font-semibold truncate">
                      {activeCategoryName}
                    </span>
                  </>
                )}
              </nav>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy tracking-tight">
                  {query.trim()
                    ? `Results for "${query.trim()}"`
                    : isFeatured
                    ? "Featured Books"
                    : activeCategoryName || "Explore Our Catalog"}
                </h1>
                <span className="text-xs text-slate-500 tabular-nums">
                  {isLoading
                    ? "Loading..."
                    : total > 0
                    ? `Showing ${startIdx}–${endIdx} of ${total} titles`
                    : "0 titles"}
                </span>
              </div>
            </div>

            {/* Right Controls: Mobile Filters + Density + Sort */}
            <div className="flex items-center gap-2 shrink-0">
              <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="lg:hidden h-9 border-slate-200 bg-white gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-brand-navy text-white rounded-full">
                        {activeFilterCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-[300px] sm:w-[330px] overflow-y-auto p-0"
                >
                  <SheetHeader className="px-4 py-3.5 border-b border-slate-100 text-left">
                    <SheetTitle className="text-sm font-semibold">
                      Filter Catalog
                    </SheetTitle>
                  </SheetHeader>
                  <div className="p-3">
                    <SidebarFilters
                      category={category}
                      author={author}
                      price={price}
                      rating={rating}
                      isFeatured={isFeatured}
                      setCategory={setCategory}
                      setAuthor={setAuthor}
                      setPrice={setPrice}
                      setRating={setRating}
                      setIsFeatured={setIsFeatured}
                      setPage={setPage}
                      onReset={handleResetFilters}
                      hasActiveFilters={hasActiveFilters}
                      className="border-0 p-1 shadow-none"
                    />
                  </div>
                </SheetContent>
              </Sheet>

              {/* View Mode Switcher */}
              <div
                className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200/80"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setDensity("compact")}
                  title="Compact grid (5 per row)"
                  aria-label="Compact grid"
                  className={cn(
                    "hidden sm:flex p-1.5 rounded-md transition-colors cursor-pointer",
                    density === "compact"
                      ? "bg-white text-brand-navy shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDensity("comfortable")}
                  title="Comfortable grid (4 per row)"
                  aria-label="Comfortable grid"
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    density === "comfortable"
                      ? "bg-white text-brand-navy shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDensity("list")}
                  title="List view"
                  aria-label="List view"
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    density === "list"
                      ? "bg-white text-brand-navy shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Sort Dropdown */}
              <Select
                value={sort || "default"}
                onValueChange={(val) => {
                  setSort(val === "default" ? "" : val);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  className="w-[170px] h-9 text-xs bg-white border-slate-200"
                  aria-label="Sort books"
                >
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Sort: Featured</SelectItem>
                  <SelectItem value="publishedDate_desc">Newest First</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating_desc">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Personalized Quick Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {quickPills.map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.onClick}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                  pill.active
                    ? "bg-brand-navy text-white border-brand-navy"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-navy/40 hover:bg-slate-100"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-medium mr-1">
                Active:
              </span>
              {query.trim() && (
                <button
                  type="button"
                  onClick={clearSearchQuery}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  "{query.trim()}"
                  <X className="w-3 h-3" />
                </button>
              )}
              {isFeatured && (
                <button
                  type="button"
                  onClick={() => {
                    setIsFeatured(false);
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 cursor-pointer"
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  Featured
                  <X className="w-3 h-3" />
                </button>
              )}
              {category !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  {activeCategoryName || "Category"}
                  <X className="w-3 h-3" />
                </button>
              )}
              {author !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthor("all");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  {activeAuthorName || "Author"}
                  <X className="w-3 h-3" />
                </button>
              )}
              {price !== DEFAULT_MAX_PRICE && (
                <button
                  type="button"
                  onClick={() => {
                    setPrice(DEFAULT_MAX_PRICE);
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  ≤ {formatINR(price)}
                  <X className="w-3 h-3" />
                </button>
              )}
              {rating !== "0" && (
                <button
                  type="button"
                  onClick={() => {
                    setRating("0");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  {rating}★+
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-semibold text-brand-navy hover:text-brand-amber underline underline-offset-2 ml-1 cursor-pointer"
              >
                Reset all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Two-Column Catalog Layout */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-5 items-start">
          {/* Smooth Sticky Independently Scrollable Left Filter Palette */}
          <div className="hidden lg:block sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
            <SidebarFilters
              category={category}
              author={author}
              price={price}
              rating={rating}
              isFeatured={isFeatured}
              setCategory={setCategory}
              setAuthor={setAuthor}
              setPrice={setPrice}
              setRating={setRating}
              setIsFeatured={setIsFeatured}
              setPage={setPage}
              onReset={handleResetFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>

          {/* Right Column: Personalized Strip + Dense Product Grid */}
          <div className="space-y-5 min-w-0">
            {!query.trim() && recentBooks.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-amber" />
                    Continue Where You Left Off
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Recently visited
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5">
                  {recentBooks.map((item) => (
                    <Link
                      key={item._id}
                      to={`/shop/${item.slug}`}
                      className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-100 bg-brand-paper/60 hover:border-brand-navy/30 hover:bg-slate-50 transition-colors min-w-0"
                    >
                      <div className="w-9 shrink-0 rounded overflow-hidden border border-slate-200/60">
                        <BookCover src={item.coverImage} alt={item.title} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-slate-800 truncate">
                          {item.title}
                        </p>
                        <p className="text-[10px] font-bold text-brand-navy tabular-nums">
                          {formatINR(
                            item.discountPrice &&
                              item.discountPrice > 0 &&
                              item.discountPrice < item.price
                              ? item.discountPrice
                              : item.price
                          )}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <ProductGrid
              books={books}
              total={total}
              isLoading={isLoading}
              isFetching={isFetching}
              page={page}
              pageSize={PAGE_SIZE}
              density={density}
              setPage={setPage}
              onResetFilters={handleResetFilters}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
