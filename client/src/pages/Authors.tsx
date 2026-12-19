import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetAuthorsQuery } from "@/services/author.service";
import type { Author } from "@/types/author";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import { SmartPagination } from "@/components/shared/SmartPagination";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ChevronRight,
  BookOpen,
  Star,
  MapPin,
  Award,
  ArrowRight,
  Users,
  X,
} from "lucide-react";

const PAGE_SIZE = 20;

const AuthorsDirectoryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialGenre = searchParams.get("genre") || "all";

  const { data, isLoading, isError } = useGetAuthorsQuery();
  const allAuthors: Author[] = useMemo(() => data?.authors ?? [], [data?.authors]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [sortBy, setSortBy] = useState<"featured" | "books" | "name">("featured");
  const [page, setPage] = useState(1);

  const availableGenres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of allAuthors) {
      for (const g of a.genres ?? []) {
        counts.set(g, (counts.get(g) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([genre]) => genre);
  }, [allAuthors]);

  const featuredAuthors = useMemo(
    () => allAuthors.filter((a) => a.isFeatured).slice(0, 4),
    [allAuthors]
  );

  const filteredAuthors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = allAuthors.filter((a) => {
      if (selectedGenre !== "all" && !(a.genres ?? []).includes(selectedGenre)) {
        return false;
      }
      if (!q) return true;
      return [
        a.name,
        a.bio,
        a.nationality,
        ...(a.genres ?? []),
        ...(a.awards ?? []),
      ].some((field) => field?.toLowerCase().includes(q));
    });

    return [...list].sort((a, b) => {
      if (sortBy === "books") return (b.booksCount ?? 0) - (a.booksCount ?? 0);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
        return b.isFeatured ? 1 : -1;
      }
      if ((b.booksCount ?? 0) !== (a.booksCount ?? 0)) {
        return (b.booksCount ?? 0) - (a.booksCount ?? 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [allAuthors, searchTerm, selectedGenre, sortBy]);

  const paginatedAuthors = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAuthors.slice(start, start + PAGE_SIZE);
  }, [filteredAuthors, page]);

  const handleGenreSelect = (genre: string) => {
    setSelectedGenre(genre);
    setPage(1);
    if (genre === "all") {
      searchParams.delete("genre");
    } else {
      searchParams.set("genre", genre);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  const showFeaturedStrip =
    !searchTerm.trim() && selectedGenre === "all" && featuredAuthors.length > 0;

  return (
    <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-brand-navy via-[#0E365C] to-[#0E7490] text-white p-7 sm:p-10 lg:p-12 relative overflow-hidden shadow-sm">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-teal-300/15 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-xs text-slate-300"
              >
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-amber-300 font-medium">Authors</span>
              </nav>

              <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Meet Our Authors
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                Explore {allAuthors.length || "our"} acclaimed writers, thinkers, and storytellers across classic literature, fiction, science, and contemporary non-fiction.
              </p>
            </div>

            <div className="relative w-full lg:w-96 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search authors, country, genre, award..."
                className="pl-10 pr-9 h-11 bg-white text-slate-900 border-0 shadow-lg rounded-xl placeholder:text-slate-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Featured Authors Spotlight */}
        {showFeaturedStrip && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </span>
                <h2 className="font-serif-display text-2xl font-semibold text-brand-navy">
                  Featured Voices
                </h2>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                Handpicked literary highlights
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredAuthors.map((author) => (
                <Link
                  key={author._id || author.name}
                  to={`/authors/${author._id}`}
                  className="group bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center gap-4 hover:border-amber-300 hover:shadow-md transition-all"
                >
                  <AuthorAvatar
                    src={author.image}
                    name={author.name}
                    aspect="square"
                    size="md"
                    className="w-20 h-20 rounded-xl ring-1 ring-slate-200 shrink-0"
                    imgClassName="group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-serif-display text-base font-semibold text-slate-900 truncate group-hover:text-brand-navy">
                        {author.name}
                      </h3>
                    </div>
                    {author.nationality && (
                      <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                        {author.nationality}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-semibold text-brand-navy bg-slate-100 px-2 py-0.5 rounded-full tabular-nums">
                        {author.booksCount ?? 0}{" "}
                        {(author.booksCount ?? 0) === 1 ? "book" : "books"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-amber group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Filter & Sort Toolbar */}
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenreSelect("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedGenre === "all"
                    ? "bg-brand-navy text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                All Genres
              </button>
              {availableGenres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => handleGenreSelect(genre)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedGenre === genre
                      ? "bg-brand-navy text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                {filteredAuthors.length}{" "}
                {filteredAuthors.length === 1 ? "author" : "authors"}
              </span>
              <Select
                value={sortBy}
                onValueChange={(v) => {
                  setSortBy(v as typeof sortBy);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[160px] h-9 bg-white">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Sort: Featured</SelectItem>
                  <SelectItem value="books">Sort: Most Books</SelectItem>
                  <SelectItem value="name">Sort: Name (A–Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Grid */}
          {isError ? (
            <div className="bg-white border border-red-200 rounded-2xl p-12 text-center text-sm text-red-600">
              Could not load authors right now. Please try again shortly.
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
                >
                  <Skeleton className="aspect-[4/5] w-full rounded-none" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedAuthors.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-14 text-center space-y-3">
              <Users className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-medium text-slate-800">
                No authors match your search
              </p>
              <p className="text-sm text-slate-500">
                Try another name, country, or reset the genre filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  handleGenreSelect("all");
                }}
              >
                Show All Authors
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
                {paginatedAuthors.map((author) => (
                  <Link
                    key={author._id || author.name}
                    to={`/authors/${author._id}`}
                    className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col hover:border-brand-navy/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {/* Portrait Image */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
                      <AuthorAvatar
                        src={author.image}
                        name={author.name}
                        aspect="auto"
                        size="xl"
                        className="w-full h-full"
                        imgClassName="group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent pointer-events-none" />

                      {author.isFeatured && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-semibold inline-flex items-center gap-1 shadow-xs">
                          <Star className="w-2.5 h-2.5 fill-white" />
                          Featured
                        </span>
                      )}

                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-brand-navy/85 backdrop-blur-sm text-white text-[10px] font-semibold inline-flex items-center gap-1 tabular-nums">
                        <BookOpen className="w-2.5 h-2.5 text-amber-400" />
                        {author.booksCount ?? 0}
                      </span>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h3 className="font-serif-display text-base sm:text-lg font-semibold leading-snug line-clamp-2 drop-shadow-xs">
                          {author.name}
                        </h3>
                        {author.nationality && (
                          <p className="text-[11px] text-slate-200 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            {author.nationality}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-3.5 flex-1 flex flex-col gap-2">
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed min-h-[2.25rem]">
                        {author.bio ||
                          `Discover books and biography of ${author.name}.`}
                      </p>

                      <div className="flex flex-wrap items-center gap-1 pt-0.5 mt-auto">
                        {(author.genres ?? []).slice(0, 2).map((genre) => (
                          <Badge
                            key={genre}
                            variant="secondary"
                            className="bg-slate-100 text-slate-700 text-[10px] font-medium px-1.5 py-0"
                          >
                            {genre}
                          </Badge>
                        ))}
                        {author.awards && author.awards.length > 0 && (
                          <span
                            title={author.awards.join(", ")}
                            className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-700 ml-auto"
                          >
                            <Award className="w-3 h-3" />
                            {author.awards.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <SmartPagination
                page={page}
                total={filteredAuthors.length}
                pageSize={PAGE_SIZE}
                onPageChange={handlePageChange}
                itemLabel="authors"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AuthorsDirectoryPage;
