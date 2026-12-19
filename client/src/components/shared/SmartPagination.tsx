import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

interface SmartPaginationProps {
  page: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
  scrollToTop?: boolean;
}

type PageToken = number | "ellipsis-start" | "ellipsis-end";

const buildPageTokens = (current: number, totalPages: number): PageToken[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: PageToken[] = [1];

  if (current > 3) {
    tokens.push("ellipsis-start");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  for (let i = start; i <= end; i++) {
    tokens.push(i);
  }

  if (current < totalPages - 2) {
    tokens.push("ellipsis-end");
  }

  tokens.push(totalPages);
  return tokens;
};

export const SmartPagination = ({
  page,
  total,
  pageSize,
  onPageChange,
  itemLabel = "items",
  className,
  scrollToTop = true,
}: SmartPaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, total);
  const tokens = buildPageTokens(page, totalPages);

  const go = (target: number) => {
    const clamped = Math.max(1, Math.min(totalPages, target));
    if (clamped === page) return;
    onPageChange(clamped);
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div
      className={cn(
        "pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3",
        className
      )}
    >
      <p className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
        Showing{" "}
        <strong className="font-semibold text-slate-800">
          {startIdx}–{endIdx}
        </strong>{" "}
        of <strong className="font-semibold text-slate-800">{total}</strong>{" "}
        {itemLabel} · Page{" "}
        <strong className="font-semibold text-slate-800">{page}</strong> of{" "}
        <strong className="font-semibold text-slate-800">{totalPages}</strong>
      </p>

      <Pagination className="mx-0 w-auto">
        <PaginationContent className="flex-wrap justify-center">
          <PaginationItem>
            <PaginationPrevious
              onClick={(e) => {
                e.preventDefault();
                go(page - 1);
              }}
              aria-disabled={page <= 1}
              className={
                page <= 1
                  ? "pointer-events-none opacity-40"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>

          {tokens.map((token) =>
            typeof token === "string" ? (
              <PaginationItem key={token}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={token}>
                <PaginationLink
                  isActive={token === page}
                  onClick={(e) => {
                    e.preventDefault();
                    go(token);
                  }}
                  className={cn(
                    "cursor-pointer tabular-nums h-9 min-w-[36px]",
                    token === page &&
                      "bg-brand-navy text-white border-brand-navy hover:bg-brand-navy-light hover:text-white"
                  )}
                >
                  {token}
                </PaginationLink>
              </PaginationItem>
            )
          )}

          <PaginationItem>
            <PaginationNext
              onClick={(e) => {
                e.preventDefault();
                go(page + 1);
              }}
              aria-disabled={page >= totalPages}
              className={
                page >= totalPages
                  ? "pointer-events-none opacity-40"
                  : "cursor-pointer"
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};
