import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Clock,
  TrendingUp,
  X,
  ArrowRight,
  Loader2,
  BookOpen,
} from "lucide-react";
import { useGetBooksQuery } from "@/services/book.service";
import { BookCover } from "@/components/shared/BookCover";
import {
  getRecentlyViewed,
  subscribeRecentlyViewed,
} from "@/lib/recentlyViewed";
import { formatINR } from "@/lib/format";
import type { Book } from "@/types/book";
import { cn } from "@/lib/utils";

const RECENT_SEARCHES_KEY = "bookstore_recent_searches";
const MAX_RECENT_SEARCHES = 6;
const TRENDING_TERMS = [
  "Atomic Habits",
  "Zero to One",
  "Psychology of Money",
  "Dune",
  "Clean Code",
  "Meditations",
];

const readRecentSearches = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

const writeRecentSearches = (items: string[]): void => {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
};

interface SearchAutocompleteProps {
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  onNavigate?: () => void;
}

const SearchAutocomplete = ({
  placeholder = "Search titles, authors, ISBN...",
  className,
  inputClassName,
  onNavigate,
}: SearchAutocompleteProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(readRecentSearches);
  const [recentBooks, setRecentBooks] = useState<Book[]>(() =>
    getRecentlyViewed().slice(0, 3)
  );

  // Keep Navbar search input aligned with URL ?search= on /shop
  useEffect(() => {
    if (location.pathname === "/shop") {
      const urlQuery = new URLSearchParams(location.search).get("search") || "";
      setQuery(urlQuery);
    }
  }, [location.pathname, location.search]);

  // Sync recently viewed books live
  useEffect(() => {
    const sync = () => setRecentBooks(getRecentlyViewed().slice(0, 3));
    return subscribeRecentlyViewed(sync);
  }, []);

  // Debounce live suggestion query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  // Reset highlighted index whenever query or results change
  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, open]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasQuery = debouncedQuery.length >= 2;
  const { data, isFetching } = useGetBooksQuery(
    {
      search: debouncedQuery,
      limit: 6,
      page: 1,
      price: 100000,
      rating: 0,
    },
    { skip: !open || !hasQuery }
  );

  const suggestions = hasQuery ? (data?.books ?? []) : [];

  const saveSearchTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [
      clean,
      ...recentSearches.filter((s) => s.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, MAX_RECENT_SEARCHES);
    setRecentSearches(next);
    writeRecentSearches(next);
  };

  const removeSearchTerm = (term: string) => {
    const next = recentSearches.filter((s) => s !== term);
    setRecentSearches(next);
    writeRecentSearches(next);
  };

  const clearAllRecent = () => {
    setRecentSearches([]);
    writeRecentSearches([]);
  };

  const submitSearch = (term: string) => {
    const trimmed = term.trim();
    if (trimmed) saveSearchTerm(trimmed);
    setOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
    const params = new URLSearchParams();
    if (trimmed) params.set("search", trimmed);
    navigate(`/shop${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const goToBook = (book: Book) => {
    saveSearchTerm(book.title);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
    navigate(`/shop/${book.slug}`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }

    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }

    const totalItems = hasQuery ? suggestions.length : recentSearches.length;

    if (e.key === "ArrowDown" && totalItems > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalItems);
      return;
    }

    if (e.key === "ArrowUp" && totalItems > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (hasQuery && activeIndex >= 0 && suggestions[activeIndex]) {
        goToBook(suggestions[activeIndex]);
      } else if (!hasQuery && activeIndex >= 0 && recentSearches[activeIndex]) {
        const term = recentSearches[activeIndex];
        setQuery(term);
        submitSearch(term);
      } else {
        submitSearch(query);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(query);
        }}
        className="relative flex items-center"
      >
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search books"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          className={cn(
            "w-full h-9 pl-9 pr-8 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-navy focus:ring-2 focus:ring-brand-navy/10 transition-all [&::-webkit-search-cancel-button]:hidden",
            inputClassName
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDebouncedQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="absolute right-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {/* Focus / Suggestions Dropdown */}
      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-slate-200 rounded-xl shadow-[0_20px_50px_-15px_rgba(11,43,75,0.22)] overflow-hidden max-h-[75vh] overflow-y-auto"
        >
          {hasQuery ? (
            /* Live Suggestions Mode */
            <div className="divide-y divide-slate-100">
              <div className="px-3.5 py-2 flex items-center justify-between bg-slate-50/70">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Suggestions
                </span>
                {isFetching && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-navy" />
                )}
              </div>

              {isFetching && suggestions.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  Searching catalog for "{debouncedQuery}"...
                </div>
              ) : suggestions.length === 0 ? (
                <div className="px-4 py-6 text-center space-y-1">
                  <BookOpen className="w-5 h-5 mx-auto text-slate-300" />
                  <p className="text-xs font-medium text-slate-700">
                    No instant matches for "{debouncedQuery}"
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Press Enter to search the full catalog
                  </p>
                </div>
              ) : (
                <ul>
                  {suggestions.map((book, idx) => {
                    const price =
                      book.discountPrice &&
                      book.discountPrice > 0 &&
                      book.discountPrice < book.price
                        ? book.discountPrice
                        : book.price;
                    return (
                      <li key={book._id}>
                        <button
                          type="button"
                          onClick={() => goToBook(book)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer",
                            idx === activeIndex
                              ? "bg-slate-100"
                              : "hover:bg-slate-50"
                          )}
                        >
                          <div className="w-9 shrink-0 rounded overflow-hidden border border-slate-100">
                            <BookCover
                              src={book.coverImage}
                              alt={book.title}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {book.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {book.author?.name || "Unknown Author"}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-brand-navy tabular-nums shrink-0">
                            {formatINR(price)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <button
                type="button"
                onClick={() => submitSearch(query)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-brand-navy bg-slate-50/70 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="truncate">
                  See all results for "{query.trim()}"
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          ) : (
            /* Focus Empty Mode: Recent Searches + Trending + Recently Viewed */
            <div className="divide-y divide-slate-100">
              {recentSearches.length > 0 && (
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={clearAllRecent}
                      className="text-[11px] font-medium text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <ul>
                    {recentSearches.map((term, idx) => (
                      <li
                        key={term}
                        className={cn(
                          "flex items-center justify-between rounded-lg transition-colors",
                          idx === activeIndex ? "bg-slate-100" : "hover:bg-slate-50"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            submitSearch(term);
                          }}
                          className="flex-1 flex items-center gap-2.5 px-2 py-1.5 text-sm text-slate-700 text-left cursor-pointer truncate"
                        >
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSearchTerm(term);
                          }}
                          aria-label={`Remove ${term} from recent searches`}
                          className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Trending Suggestions */}
              <div className="p-3.5 space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-brand-amber" />
                  Trending Searches
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TRENDING_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        submitSearch(term);
                      }}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-brand-navy hover:text-white transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recently Viewed Books Quick Jump */}
              {recentBooks.length > 0 && (
                <div className="p-3 space-y-1.5">
                  <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Recently Viewed
                  </span>
                  <ul>
                    {recentBooks.map((book) => (
                      <li key={book._id}>
                        <button
                          type="button"
                          onClick={() => goToBook(book)}
                          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-50 text-left transition-colors cursor-pointer"
                        >
                          <div className="w-7 shrink-0 rounded overflow-hidden border border-slate-100">
                            <BookCover
                              src={book.coverImage}
                              alt={book.title}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-800 truncate">
                              {book.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {book.author?.name || "Unknown Author"}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-brand-navy tabular-nums shrink-0">
                            {formatINR(
                              book.discountPrice &&
                                book.discountPrice > 0 &&
                                book.discountPrice < book.price
                                ? book.discountPrice
                                : book.price
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;
