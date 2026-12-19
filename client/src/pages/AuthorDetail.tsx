import { Link, useParams } from "react-router-dom";
import { useGetAuthorQuery } from "@/services/author.service";
import type { Book } from "@/types/book";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import ProductCard from "@/components/shop/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Calendar,
  BookOpen,
  Globe,
  Mail,
  Award,
  Star,
  ExternalLink,
} from "lucide-react";

const AuthorDetailPage = () => {
  const { id = "" } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useGetAuthorQuery(id, { skip: !id });

  const author = data?.author;
  const books: Book[] = data?.books ?? [];

  if (isLoading) {
    return (
      <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row gap-8">
            <Skeleton className="w-56 aspect-[4/5] rounded-2xl shrink-0 mx-auto md:mx-0" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !author) {
    return (
      <div className="bg-brand-paper min-h-screen pt-28 pb-20 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-serif-display text-2xl font-semibold text-brand-navy">
            Author Not Found
          </h1>
          <p className="text-sm text-slate-600">
            This author profile may have been removed or the link is incorrect.
          </p>
          <Button asChild className="bg-brand-navy hover:bg-brand-navy-light text-white">
            <Link to="/authors">
              <ArrowLeft className="w-4 h-4" />
              Back to Authors
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const socialItems = [
    { label: "Twitter / X", url: author.socialLinks?.twitter },
    { label: "Instagram", url: author.socialLinks?.instagram },
    { label: "LinkedIn", url: author.socialLinks?.linkedin },
    { label: "Goodreads", url: author.socialLinks?.goodreads },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url?.trim()));

  return (
    <div className="bg-brand-paper min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
          >
            <Link to="/" className="hover:text-brand-navy transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/authors" className="hover:text-brand-navy transition-colors">
              Authors
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-medium">{author.name}</span>
          </nav>

          <Link
            to="/authors"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-brand-navy transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Authors
          </Link>
        </div>

        {/* Author Hero Profile */}
        <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="flex flex-col md:flex-row gap-8 lg:gap-10 items-start">
            {/* Portrait Frame */}
            <div className="w-48 sm:w-56 lg:w-64 shrink-0 mx-auto md:mx-0 space-y-3">
              <div className="rounded-2xl overflow-hidden ring-1 ring-slate-200 shadow-md bg-slate-100">
                <AuthorAvatar
                  src={author.image}
                  name={author.name}
                  aspect="portrait"
                  size="xl"
                  className="w-full"
                />
              </div>

              {(author.website || author.email) && (
                <div className="flex flex-col gap-2">
                  {author.website && (
                    <a
                      href={author.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:border-brand-navy hover:text-brand-navy transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      Official Website
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}
                  {author.email && (
                    <a
                      href={`mailto:${author.email}`}
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:border-brand-navy hover:text-brand-navy transition-colors truncate"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{author.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Bio & Metadata */}
            <div className="flex-1 min-w-0 space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {author.isFeatured && (
                    <Badge className="bg-amber-500 text-white hover:bg-amber-500 gap-1">
                      <Star className="w-3 h-3 fill-white" />
                      Featured Author
                    </Badge>
                  )}
                  <Badge
                    variant="secondary"
                    className="bg-brand-navy/10 text-brand-navy gap-1 tabular-nums"
                  >
                    <BookOpen className="w-3 h-3" />
                    {books.length} {books.length === 1 ? "Book" : "Books"} in Catalog
                  </Badge>
                </div>

                <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-brand-navy leading-tight">
                  {author.name}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  {author.nationality && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-brand-amber" />
                      {author.nationality}
                    </span>
                  )}
                  {author.birthDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-brand-amber" />
                      {author.birthDate}
                    </span>
                  )}
                </div>
              </div>

              {/* Genres */}
              {author.genres && author.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {author.genres.map((genre) => (
                    <Link
                      key={genre}
                      to={`/authors?genre=${encodeURIComponent(genre)}`}
                    >
                      <Badge
                        variant="secondary"
                        className="bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                      >
                        {genre}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}

              {/* Biography */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Biography
                </h2>
                {author.bio && author.fullBio && author.fullBio !== author.bio && (
                  <p className="text-base font-medium text-slate-800 leading-relaxed">
                    {author.bio}
                  </p>
                )}
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed whitespace-pre-line">
                  {author.fullBio ||
                    author.bio ||
                    `${author.name} is an acclaimed author featured in the Book Store collection.`}
                </p>
              </div>

              {/* Awards */}
              {author.awards && author.awards.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Awards & Recognition
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {author.awards.map((award) => (
                      <span
                        key={award}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-medium"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        {award}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Social Links */}
              {socialItems.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Connect
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {socialItems.map((item) => (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        {item.label}
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Books by this Author */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
                Books by {author.name}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                {books.length} {books.length === 1 ? "title" : "titles"} available
              </p>
            </div>
            {books.length > 0 && (
              <Button variant="outline" size="sm" asChild className="bg-white self-start sm:self-auto">
                <Link to={`/shop?author=${author._id}`}>
                  Filter in Shop
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            )}
          </div>

          {books.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-700">
                No books currently listed for {author.name}
              </p>
              <Button variant="outline" size="sm" asChild className="mt-2">
                <Link to="/shop">Browse Full Catalog</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
              {books.map((book) => (
                <ProductCard key={book._id} book={book} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AuthorDetailPage;
