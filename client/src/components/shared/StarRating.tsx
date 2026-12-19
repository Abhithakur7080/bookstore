import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating?: number;
  count?: number;
  size?: "xs" | "sm" | "md";
  showValue?: boolean;
  className?: string;
}

const sizeMap = {
  xs: "w-3 h-3",
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
};

export const StarRating = ({
  rating = 0,
  count,
  size = "sm",
  showValue = false,
  className,
}: StarRatingProps) => {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, index) => {
          const filled = index < Math.floor(safeRating);
          const half = !filled && index < safeRating && safeRating - index >= 0.4;
          return (
            <Star
              key={index}
              className={cn(
                sizeMap[size],
                filled || half
                  ? "text-amber-500 fill-amber-400"
                  : "text-slate-200 fill-slate-100"
              )}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-slate-700 tabular-nums ml-0.5">
          {safeRating > 0 ? safeRating.toFixed(1) : "New"}
        </span>
      )}
      {typeof count === "number" && count > 0 && (
        <span className="text-xs text-muted-foreground tabular-nums">
          ({count})
        </span>
      )}
    </div>
  );
};
