import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
} from "lucide-react";
import { useGetCategoriesQuery } from "@/services/category.service";
import { useGetAuthorsQuery } from "@/services/author.service";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

const ratings = [4, 3, 2];
const pricePresets = [
  { label: "Under ₹300", value: 300 },
  { label: "Under ₹500", value: 500 },
  { label: "Under ₹800", value: 800 },
  { label: "Under ₹1,200", value: 1200 },
];

interface SidebarFiltersProps {
  category: string;
  author: string;
  price: number;
  rating: string;
  isFeatured: boolean;
  setCategory: (value: string) => void;
  setAuthor: (value: string) => void;
  setPrice: (value: number) => void;
  setRating: (value: string) => void;
  setIsFeatured: (value: boolean) => void;
  setPage: (value: number) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  className?: string;
}

const SectionHeader = ({
  title,
  open,
  onToggle,
  active,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  active?: boolean;
}) => (
  <button
    type="button"
    onClick={onToggle}
    className="w-full flex items-center justify-between text-left py-0.5 cursor-pointer group"
  >
    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 group-hover:text-brand-navy">
      {title}
      {active && <span className="w-1.5 h-1.5 rounded-full bg-brand-amber" />}
    </span>
    {open ? (
      <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
    )}
  </button>
);

const SidebarFilters = ({
  category,
  author,
  price,
  rating,
  isFeatured,
  setCategory,
  setAuthor,
  setPrice,
  setRating,
  setIsFeatured,
  setPage,
  onReset,
  hasActiveFilters,
  className,
}: SidebarFiltersProps) => {
  const { data: categoriesData, isLoading: loadingCategories } =
    useGetCategoriesQuery();
  const { data: authorsData, isLoading: loadingAuthors } = useGetAuthorsQuery();

  const categories = categoriesData?.categories ?? [];
  const authors = authorsData?.authors ?? [];

  const [openSections, setOpenSections] = useState({
    highlights: true,
    categories: true,
    price: true,
    rating: true,
    authors: true,
  });

  const [catSearch, setCatSearch] = useState("");
  const [authorSearch, setAuthorSearch] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllAuthors, setShowAllAuthors] = useState(false);

  const toggleSection = (key: keyof typeof openSections) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, catSearch]);

  const filteredAuthors = useMemo(() => {
    const q = authorSearch.trim().toLowerCase();
    if (!q) return authors;
    return authors.filter((a) => a.name.toLowerCase().includes(q));
  }, [authors, authorSearch]);

  const handleToggle = (
    value: string,
    selected: string,
    setter: (val: string) => void,
    fallback = "all"
  ) => {
    setter(value === selected ? fallback : value);
    setPage(1);
  };

  const visibleCats =
    catSearch || showAllCategories
      ? filteredCategories
      : filteredCategories.slice(0, 7);

  const visibleAuthors =
    authorSearch || showAllAuthors
      ? filteredAuthors
      : filteredAuthors.slice(0, 7);

  return (
    <aside
      className={cn(
        "bg-white border border-slate-200/80 rounded-xl p-4 space-y-4 shadow-xs",
        className
      )}
      aria-label="Catalog filters"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-sm font-bold text-slate-900">Filters</h2>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-6 px-2 text-[11px] font-semibold text-brand-amber hover:text-brand-amber-hover hover:bg-amber-50 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Clear all
          </Button>
        )}
      </div>

      <Separator />

      {/* Highlights / Quick Toggle */}
      <div className="space-y-2.5">
        <SectionHeader
          title="Highlights"
          open={openSections.highlights}
          onToggle={() => toggleSection("highlights")}
          active={isFeatured}
        />
        {openSections.highlights && (
          <Label
            htmlFor="filter-featured"
            className={cn(
              "flex items-center gap-2 text-xs cursor-pointer py-1 px-2 rounded-md border transition-colors",
              isFeatured
                ? "bg-amber-50 border-amber-200 text-amber-900 font-semibold"
                : "border-transparent text-slate-600 hover:bg-slate-50"
            )}
          >
            <Checkbox
              id="filter-featured"
              checked={isFeatured}
              onCheckedChange={(checked) => {
                setIsFeatured(Boolean(checked));
                setPage(1);
              }}
            />
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Editor's Featured Picks
          </Label>
        )}
      </div>

      <Separator />

      {/* Categories with inline search */}
      <div className="space-y-2.5">
        <SectionHeader
          title="Categories"
          open={openSections.categories}
          onToggle={() => toggleSection("categories")}
          active={category !== "all"}
        />
        {openSections.categories && (
          <div className="space-y-2">
            {categories.length > 7 && (
              <div className="relative">
                <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="Filter categories..."
                  className="h-7 pl-7 text-xs bg-slate-50 border-slate-200"
                />
              </div>
            )}
            {loadingCategories ? (
              <div className="space-y-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <ul className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {!catSearch && (
                  <li>
                    <Label
                      htmlFor="category-all"
                      className={cn(
                        "flex items-center gap-2 text-xs cursor-pointer py-1 px-1.5 rounded-md transition-colors",
                        category === "all"
                          ? "bg-slate-100 text-brand-navy font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Checkbox
                        id="category-all"
                        checked={category === "all"}
                        onCheckedChange={() => {
                          setCategory("all");
                          setPage(1);
                        }}
                      />
                      All Categories
                    </Label>
                  </li>
                )}
                {visibleCats.map((cat) => (
                  <li key={cat._id}>
                    <Label
                      htmlFor={`cat-${cat._id}`}
                      className={cn(
                        "flex items-center gap-2 text-xs cursor-pointer py-1 px-1.5 rounded-md transition-colors",
                        category === cat._id
                          ? "bg-slate-100 text-brand-navy font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Checkbox
                        id={`cat-${cat._id}`}
                        checked={category === cat._id}
                        onCheckedChange={() =>
                          cat._id && handleToggle(cat._id, category, setCategory, "all")
                        }
                      />
                      <span className="truncate">{cat.name}</span>
                    </Label>
                  </li>
                ))}
                {visibleCats.length === 0 && (
                  <li className="text-[11px] text-slate-400 px-1.5 py-2">
                    No matching categories
                  </li>
                )}
              </ul>
            )}
            {!catSearch && filteredCategories.length > 7 && (
              <button
                type="button"
                className="text-[11px] font-semibold text-brand-teal hover:underline px-1.5 cursor-pointer"
                onClick={() => setShowAllCategories((prev) => !prev)}
              >
                {showAllCategories
                  ? "Show fewer"
                  : `+${filteredCategories.length - 7} more categories`}
              </button>
            )}
          </div>
        )}
      </div>

      <Separator />

      {/* Price Range + Quick Presets */}
      <div className="space-y-2.5">
        <SectionHeader
          title="Price"
          open={openSections.price}
          onToggle={() => toggleSection("price")}
          active={price !== 2000}
        />
        {openSections.price && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-1.5">
              {pricePresets.map((preset) => {
                const active = price === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => {
                      setPrice(active ? 2000 : preset.value);
                      setPage(1);
                    }}
                    className={cn(
                      "px-2 py-1.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer",
                      active
                        ? "bg-brand-navy text-white border-brand-navy"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-navy/40"
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="px-0.5 space-y-1.5">
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Max budget</span>
                <span className="font-semibold text-brand-navy tabular-nums">
                  {formatINR(price)}
                </span>
              </div>
              <Slider
                value={[price]}
                onValueChange={([val]) => {
                  setPrice(val);
                  setPage(1);
                }}
                min={100}
                max={2000}
                step={50}
                aria-label="Maximum price"
              />
            </div>
          </div>
        )}
      </div>

      <Separator />

      {/* Ratings */}
      <div className="space-y-2.5">
        <SectionHeader
          title="Customer Rating"
          open={openSections.rating}
          onToggle={() => toggleSection("rating")}
          active={rating !== "0"}
        />
        {openSections.rating && (
          <ul className="space-y-1">
            {ratings.map((rate) => {
              const isSelected = rating === String(rate);
              return (
                <li key={rate}>
                  <Label
                    htmlFor={`rating-${rate}`}
                    className={cn(
                      "flex items-center gap-2 text-xs cursor-pointer py-1 px-1.5 rounded-md transition-colors",
                      isSelected
                        ? "bg-slate-100 text-brand-navy font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Checkbox
                      id={`rating-${rate}`}
                      checked={isSelected}
                      onCheckedChange={() =>
                        handleToggle(String(rate), rating, setRating, "0")
                      }
                    />
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-3 h-3",
                            i < rate
                              ? "text-amber-500 fill-amber-400"
                              : "text-slate-200 fill-slate-100"
                          )}
                        />
                      ))}
                      <span className="text-[11px] text-slate-500 ml-1">& up</span>
                    </span>
                  </Label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Separator />

      {/* Authors with inline search */}
      <div className="space-y-2.5">
        <SectionHeader
          title="Authors"
          open={openSections.authors}
          onToggle={() => toggleSection("authors")}
          active={author !== "all"}
        />
        {openSections.authors && (
          <div className="space-y-2">
            {authors.length > 7 && (
              <div className="relative">
                <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={authorSearch}
                  onChange={(e) => setAuthorSearch(e.target.value)}
                  placeholder="Filter authors..."
                  className="h-7 pl-7 text-xs bg-slate-50 border-slate-200"
                />
              </div>
            )}
            {loadingAuthors ? (
              <div className="space-y-1.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-4 w-2/3 bg-slate-100 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <ul className="space-y-1 max-h-56 overflow-y-auto pr-1">
                {!authorSearch && (
                  <li>
                    <Label
                      htmlFor="author-all"
                      className={cn(
                        "flex items-center gap-2 text-xs cursor-pointer py-1 px-1.5 rounded-md transition-colors",
                        author === "all"
                          ? "bg-slate-100 text-brand-navy font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Checkbox
                        id="author-all"
                        checked={author === "all"}
                        onCheckedChange={() => {
                          setAuthor("all");
                          setPage(1);
                        }}
                      />
                      All Authors
                    </Label>
                  </li>
                )}
                {visibleAuthors.map((a) => (
                  <li key={a._id}>
                    <Label
                      htmlFor={`author-${a._id}`}
                      className={cn(
                        "flex items-center gap-2 text-xs cursor-pointer py-1 px-1.5 rounded-md transition-colors",
                        author === a._id
                          ? "bg-slate-100 text-brand-navy font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Checkbox
                        id={`author-${a._id}`}
                        checked={author === a._id}
                        onCheckedChange={() =>
                          a._id && handleToggle(a._id, author, setAuthor, "all")
                        }
                      />
                      <span className="truncate">{a.name}</span>
                    </Label>
                  </li>
                ))}
                {visibleAuthors.length === 0 && (
                  <li className="text-[11px] text-slate-400 px-1.5 py-2">
                    No matching authors
                  </li>
                )}
              </ul>
            )}
            {!authorSearch && filteredAuthors.length > 7 && (
              <button
                type="button"
                className="text-[11px] font-semibold text-brand-teal hover:underline px-1.5 cursor-pointer"
                onClick={() => setShowAllAuthors((prev) => !prev)}
              >
                {showAllAuthors
                  ? "Show fewer"
                  : `+${filteredAuthors.length - 7} more authors`}
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

export default SidebarFilters;
