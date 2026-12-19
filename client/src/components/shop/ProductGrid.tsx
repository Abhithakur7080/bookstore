import { Button } from "@/components/ui/button";
import { SmartPagination } from "@/components/shared/SmartPagination";
import ProductCard, {
  ProductCardSkeleton,
  ProductListCard,
  ProductListCardSkeleton,
} from "./ProductCard";
import type { Book } from "@/types/book";
import { BookOpen, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGridProps {
  books: Book[];
  total: number;
  isLoading: boolean;
  isFetching?: boolean;
  page: number;
  pageSize?: number;
  density?: "compact" | "comfortable" | "list";
  setPage: (page: number) => void;
  onResetFilters?: () => void;
}

const ProductGrid = ({
  books,
  total,
  isLoading,
  isFetching = false,
  page,
  pageSize = 20,
  density = "compact",
  setPage,
  onResetFilters,
}: ProductGridProps) => {
  const isCompact = density === "compact";
  const isList = density === "list";

  const goToPage = (target: number) => {
    if (target === page) return;
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const gridClass = isCompact
    ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4"
    : "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5";

  if (isLoading) {
    if (isList) {
      return (
        <div className="space-y-3.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductListCardSkeleton key={i} />
          ))}
        </div>
      );
    }
    return (
      <div className={gridClass}>
        {Array.from({ length: isCompact ? 15 : 12 }).map((_, i) => (
          <ProductCardSkeleton key={i} compact={isCompact} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 px-6 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <BookOpen className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 max-w-sm mx-auto">
          <h3 className="text-base font-semibold text-slate-900">
            No matching books found
          </h3>
          <p className="text-sm text-slate-500">
            Try broadening your search term, raising the price limit, or clearing
            active filters.
          </p>
        </div>
        {onResetFilters && (
          <Button
            variant="outline"
            onClick={onResetFilters}
            className="border-slate-300 text-slate-800 hover:border-brand-navy cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {isList ? (
        <div
          className={cn(
            "space-y-3.5 transition-opacity duration-200",
            isFetching ? "opacity-60" : "opacity-100"
          )}
        >
          {books.map((book) => (
            <ProductListCard key={book._id} book={book} />
          ))}
        </div>
      ) : (
        <div
          className={cn(
            gridClass,
            "transition-opacity duration-200",
            isFetching ? "opacity-60" : "opacity-100"
          )}
        >
          {books.map((book) => (
            <ProductCard key={book._id} book={book} compact={isCompact} />
          ))}
        </div>
      )}

      <SmartPagination
        page={page}
        total={total}
        pageSize={pageSize}
        itemLabel="books"
        onPageChange={goToPage}
      />
    </div>
  );
};

export default ProductGrid;
