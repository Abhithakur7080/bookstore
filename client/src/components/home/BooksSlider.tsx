import React from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen } from "lucide-react";
import type { Book } from "@/types/book";
import { useNavigate } from "react-router-dom";
import ProductCard, { ProductCardSkeleton } from "@/components/shop/ProductCard";

export interface BooksSliderProps {
  books: Book[];
  title: string;
  slogan?: string;
  loading?: boolean;
  maxItems?: number;
  viewAllParams?: string;
}

const BooksSlider: React.FC<BooksSliderProps> = ({
  books,
  title,
  slogan,
  loading = false,
  maxItems,
  viewAllParams,
}) => {
  // Keep storefront carousels focused on in-stock books ready to buy
  const inStockBooks = books.filter(
    (b) => typeof b.stock !== "number" || b.stock > 0
  );
  const displayBooks = maxItems ? inStockBooks.slice(0, maxItems) : inStockBooks;
  const skeletonCount = 5;
  const navigate = useNavigate();

  const handleViewAll = () => {
    if (viewAllParams) {
      navigate(`/shop?${viewAllParams}`);
      return;
    }

    const params = new URLSearchParams();
    params.set("category", "all");
    params.set("author", "all");
    params.set("rating", "0");
    params.set("price", "1000");
    params.set("page", "1");

    if (title === "New Arrivals") {
      params.set("sort", "publishedDate_desc");
    } else if (title === "Featured Books") {
      params.set("isFeatured", "true");
    } else if (title === "Popular Books") {
      params.set("sort", "popular");
    }
    navigate(`/shop?${params.toString()}`);
  };

  return (
    <section className="py-14 lg:py-16 w-full bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy tracking-tight">
              {title}
            </h2>
            {slogan && (
              <p className="text-sm text-slate-600">{slogan}</p>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleViewAll}
            className="self-start sm:self-auto border-slate-300 text-slate-800 hover:border-brand-navy hover:text-brand-navy hover:bg-slate-50 cursor-pointer"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Carousel */}
        {!loading && displayBooks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-14 px-6 text-center space-y-2">
            <BookOpen className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
            <p className="text-sm font-medium text-slate-700">
              No titles available in this collection yet.
            </p>
            <p className="text-xs text-slate-500">
              Check back soon for freshly curated additions.
            </p>
          </div>
        ) : (
          <div className="relative">
            <Carousel
              opts={{
                align: "start",
                loop: displayBooks.length > 5,
                dragFree: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {loading
                  ? Array.from({ length: skeletonCount }, (_, index) => (
                      <CarouselItem
                        key={`skeleton-${index}`}
                        className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
                      >
                        <ProductCardSkeleton />
                      </CarouselItem>
                    ))
                  : displayBooks.map((book, index) => (
                      <CarouselItem
                        key={book._id || `book-${index}`}
                        className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
                      >
                        <ProductCard book={book} />
                      </CarouselItem>
                    ))}
              </CarouselContent>

              {!loading && displayBooks.length > 4 && (
                <>
                  <CarouselPrevious className="hidden md:flex -left-4 bg-white border-slate-200 text-slate-700 hover:bg-brand-navy hover:text-white hover:border-brand-navy shadow-md" />
                  <CarouselNext className="hidden md:flex -right-4 bg-white border-slate-200 text-slate-700 hover:bg-brand-navy hover:text-white hover:border-brand-navy shadow-md" />
                </>
              )}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  );
};

export default BooksSlider;
