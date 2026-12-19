import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  useGetAuthorsQuery,
  useCreateAuthorMutation,
  useUpdateAuthorMutation,
  useDeleteAuthorMutation,
} from "@/services/author.service";
import type { Author, AuthorCreateInput } from "@/types/author";
import TableView from "@/components/shared/TableView";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { AuthorAvatar } from "@/components/shared/AuthorAvatar";
import { SmartPagination } from "@/components/shared/SmartPagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  Loader2,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Star,
  BookOpen,
  Globe,
  Award,
  ExternalLink,
  Calendar,
  MapPin,
  Users,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "react-hot-toast";

const PAGE_SIZE = 12;

interface AuthorFormState {
  name: string;
  image: string;
  nationality: string;
  birthDate: string;
  website: string;
  email: string;
  bio: string;
  fullBio: string;
  genresText: string;
  awardsText: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  goodreads: string;
  isFeatured: boolean;
}

const emptyForm: AuthorFormState = {
  name: "",
  image: "",
  nationality: "",
  birthDate: "",
  website: "",
  email: "",
  bio: "",
  fullBio: "",
  genresText: "",
  awardsText: "",
  twitter: "",
  instagram: "",
  linkedin: "",
  goodreads: "",
  isFeatured: false,
};

const parseCommaList = (text: string) =>
  Array.from(
    new Set(
      text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

const AuthorsPage = () => {
  const [createAuthor, { isLoading: creating }] = useCreateAuthorMutation();
  const [updateAuthor, { isLoading: updating }] = useUpdateAuthorMutation();
  const [deleteAuthor, { isLoading: deleting }] = useDeleteAuthorMutation();
  const { data, isLoading, isError } = useGetAuthorsQuery();

  const allAuthors: Author[] = useMemo(() => data?.authors ?? [], [data?.authors]);
  const total: number = data?.total ?? allAuthors.length;

  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "books" | "name" | "newest">("featured");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Author | null>(null);
  const [form, setForm] = useState<AuthorFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const stats = useMemo(() => {
    const featured = allAuthors.filter((a) => a.isFeatured).length;
    const withImage = allAuthors.filter((a) => Boolean(a.image?.trim())).length;
    const totalBooks = allAuthors.reduce((sum, a) => sum + (a.booksCount ?? 0), 0);
    return { featured, withImage, totalBooks };
  }, [allAuthors]);

  const handleOpen = (author?: Author) => {
    if (author) {
      setSelected(author);
      setEditMode(true);
      setForm({
        name: author.name || "",
        image: author.image || "",
        nationality: author.nationality || "",
        birthDate: author.birthDate || "",
        website: author.website || "",
        email: author.email || "",
        bio: author.bio || "",
        fullBio: author.fullBio || "",
        genresText: author.genres?.join(", ") || "",
        awardsText: author.awards?.join(", ") || "",
        twitter: author.socialLinks?.twitter || "",
        instagram: author.socialLinks?.instagram || "",
        linkedin: author.socialLinks?.linkedin || "",
        goodreads: author.socialLinks?.goodreads || "",
        isFeatured: Boolean(author.isFeatured),
      });
    } else {
      setSelected(null);
      setEditMode(false);
      setForm(emptyForm);
    }
    setOpen(true);
  };

  const setField = <K extends keyof AuthorFormState>(
    key: K,
    value: AuthorFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Author name is required");
      return;
    }

    const payload: AuthorCreateInput = {
      name: form.name.trim(),
      image: form.image.trim(),
      nationality: form.nationality.trim(),
      birthDate: form.birthDate.trim(),
      website: form.website.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
      fullBio: form.fullBio.trim(),
      genres: parseCommaList(form.genresText),
      awards: parseCommaList(form.awardsText),
      socialLinks: {
        twitter: form.twitter.trim(),
        instagram: form.instagram.trim(),
        linkedin: form.linkedin.trim(),
        goodreads: form.goodreads.trim(),
      },
      isFeatured: form.isFeatured,
    };

    try {
      if (editMode && selected?._id) {
        await updateAuthor({
          _id: selected._id,
          ...payload,
        }).unwrap();
        toast.success("Author updated");
      } else {
        await createAuthor(payload).unwrap();
        toast.success("Author created");
      }
      setOpen(false);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Operation failed");
    }
  };

  const handleToggleFeatured = async (author: Author) => {
    if (!author._id) return;
    try {
      await updateAuthor({
        _id: author._id,
        isFeatured: !author.isFeatured,
      }).unwrap();
      toast.success(
        author.isFeatured
          ? `Removed ${author.name} from featured`
          : `Marked ${author.name} as featured`
      );
    } catch {
      toast.error("Could not update featured status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAuthor(deleteTarget.id).unwrap();
      toast.success("Author deleted");
      setDeleteTarget(null);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to delete author");
    }
  };

  const filteredAuthors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = allAuthors.filter((a) => {
      if (featuredOnly && !a.isFeatured) return false;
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
      if (sortBy === "newest") {
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      }
      // featured default
      if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
        return b.isFeatured ? 1 : -1;
      }
      if ((b.booksCount ?? 0) !== (a.booksCount ?? 0)) {
        return (b.booksCount ?? 0) - (a.booksCount ?? 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [allAuthors, searchTerm, featuredOnly, sortBy]);

  const paginatedAuthors = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAuthors.slice(start, start + PAGE_SIZE);
  }, [filteredAuthors, page]);

  const columns = [
    {
      key: "name",
      header: "Author",
      render: (a: Author) => (
        <div className="flex items-center gap-3">
          <AuthorAvatar
            src={a.image}
            name={a.name}
            aspect="circle"
            size="sm"
            className="w-10 h-10 ring-1 ring-slate-200"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-900 truncate">{a.name}</span>
              {a.isFeatured && (
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">
              {[a.nationality, a.birthDate].filter(Boolean).join(" · ") || "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "genres",
      header: "Genres",
      render: (a: Author) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {a.genres && a.genres.length > 0 ? (
            a.genres.slice(0, 2).map((g) => (
              <Badge key={g} variant="secondary" className="text-[11px] font-normal">
                {g}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      ),
    },
    {
      key: "booksCount",
      header: "Books",
      render: (a: Author) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy bg-slate-100 px-2 py-0.5 rounded-full tabular-nums">
          <BookOpen className="w-3 h-3" />
          {a.booksCount ?? 0}
        </span>
      ),
    },
    {
      key: "bio",
      header: "Biography",
      render: (a: Author) => (
        <span className="text-slate-600 line-clamp-2 max-w-md text-xs">
          {a.bio || "—"}
        </span>
      ),
    },
  ];

  const saving = creating || updating;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Authors</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage rich author profiles, portraits, biographies, awards, and social links
          </p>
        </div>

        <Button
          onClick={() => handleOpen()}
          className="bg-brand-navy hover:bg-brand-navy-light text-white h-9 shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Author
        </Button>
      </div>

      {/* Compact Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-brand-navy/10 text-brand-navy flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900 leading-tight tabular-nums">
              {total}
            </p>
            <p className="text-xs text-slate-500">Total Authors</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Star className="w-4 h-4" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900 leading-tight tabular-nums">
              {stats.featured}
            </p>
            <p className="text-xs text-slate-500">Featured</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
            <ImageIcon className="w-4 h-4" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900 leading-tight tabular-nums">
              {stats.withImage}
            </p>
            <p className="text-xs text-slate-500">With Portrait</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900 leading-tight tabular-nums">
              {stats.totalBooks}
            </p>
            <p className="text-xs text-slate-500">Linked Books</p>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search name, country, genre, award..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-9 bg-slate-50/70 border-slate-200"
            />
          </div>

          <Button
            type="button"
            variant={featuredOnly ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setFeaturedOnly((v) => !v);
              setPage(1);
            }}
            className={`h-9 cursor-pointer ${
              featuredOnly
                ? "bg-amber-600 hover:bg-amber-700 text-white"
                : "text-slate-600"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${featuredOnly ? "fill-white" : ""}`} />
            Featured Only
          </Button>
        </div>

        <div className="flex items-center gap-2.5">
          <Select
            value={sortBy}
            onValueChange={(v) => {
              setSortBy(v as typeof sortBy);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[155px] h-9 bg-slate-50/70">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Sort: Featured</SelectItem>
              <SelectItem value="books">Sort: Most Books</SelectItem>
              <SelectItem value="name">Sort: Name (A–Z)</SelectItem>
              <SelectItem value="newest">Sort: Newest</SelectItem>
            </SelectContent>
          </Select>

          <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-brand-navy shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-brand-navy shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {isError ? (
        <div className="bg-white border border-red-200 rounded-xl p-10 text-center text-red-600 text-sm">
          Failed to load authors. Please refresh and try again.
        </div>
      ) : viewMode === "table" ? (
        <div className="space-y-4">
          <TableView
            data={paginatedAuthors}
            columns={columns}
            isLoading={isLoading}
            isError={isError}
            showRowNumbers
            emptyMessage="No authors match your filters"
            onEdit={handleOpen}
            onDelete={(id, a) => setDeleteTarget({ id, name: a.name })}
            getId={(author) => author._id}
          />
          <SmartPagination
            page={page}
            total={filteredAuthors.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel="authors"
          />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : paginatedAuthors.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-14 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-medium text-slate-700">No authors found</p>
          <p className="text-xs text-slate-500">
            Try clearing your search filter or add a new author profile.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearchTerm("");
              setFeaturedOnly(false);
              setPage(1);
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {paginatedAuthors.map((author) => (
              <div
                key={author._id || author.name}
                className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col hover:border-slate-300 hover:shadow-md transition-all duration-200"
              >
                {/* Portrait Header */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <AuthorAvatar
                    src={author.image}
                    name={author.name}
                    aspect="auto"
                    size="lg"
                    className="w-full h-full"
                    imgClassName="group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent pointer-events-none" />

                  {/* Top Left: Featured toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(author)}
                    title={
                      author.isFeatured
                        ? "Remove from featured"
                        : "Mark as featured"
                    }
                    className={`absolute top-3 left-3 h-7 px-2 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 backdrop-blur-md transition-colors cursor-pointer ${
                      author.isFeatured
                        ? "bg-amber-500 text-white shadow-xs"
                        : "bg-white/85 text-slate-700 hover:bg-white"
                    }`}
                  >
                    <Star
                      className={`w-3 h-3 ${
                        author.isFeatured ? "fill-white" : ""
                      }`}
                    />
                    {author.isFeatured ? "Featured" : "Feature"}
                  </button>

                  {/* Top Right: Books Count */}
                  <span className="absolute top-3 right-3 h-7 px-2.5 rounded-full bg-brand-navy/90 backdrop-blur-md text-white text-[11px] font-semibold inline-flex items-center gap-1 tabular-nums">
                    <BookOpen className="w-3 h-3 text-amber-400" />
                    {author.booksCount ?? 0}
                  </span>

                  {/* Bottom Name Overlay */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <h3 className="font-serif-display text-lg font-semibold leading-tight truncate drop-shadow-xs">
                      {author.name}
                    </h3>
                    {(author.nationality || author.birthDate) && (
                      <p className="text-[11px] text-slate-200 flex items-center gap-2 mt-0.5 truncate">
                        {author.nationality && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                            {author.nationality}
                          </span>
                        )}
                        {author.birthDate && (
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Calendar className="w-3 h-3 text-amber-300" />
                            {author.birthDate}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Body Details */}
                <div className="p-4 flex-1 flex flex-col gap-3">
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 min-h-[3.375rem]">
                    {author.bio ||
                      "No biography added yet. Click edit to complete this author's profile."}
                  </p>

                  {/* Genres */}
                  <div className="flex flex-wrap gap-1.5 min-h-[22px]">
                    {author.genres && author.genres.length > 0 ? (
                      <>
                        {author.genres.slice(0, 2).map((genre) => (
                          <Badge
                            key={genre}
                            variant="secondary"
                            className="bg-slate-100 text-slate-700 text-[10px] font-medium px-2 py-0"
                          >
                            {genre}
                          </Badge>
                        ))}
                        {author.genres.length > 2 && (
                          <Badge
                            variant="secondary"
                            className="bg-slate-50 text-slate-500 text-[10px] px-1.5 py-0"
                          >
                            +{author.genres.length - 2}
                          </Badge>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">
                        No genres tagged
                      </span>
                    )}
                  </div>

                  {/* Awards / Website indicators */}
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1 mt-auto">
                    {author.awards && author.awards.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        {author.awards.length}{" "}
                        {author.awards.length === 1 ? "award" : "awards"}
                      </span>
                    )}
                    {author.website && (
                      <a
                        href={author.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-teal-700 hover:underline truncate"
                      >
                        <Globe className="w-3.5 h-3.5 shrink-0" />
                        Website
                      </a>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-3.5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                  {author._id ? (
                    <Link
                      to={`/authors/${author._id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-brand-navy transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Profile
                    </Link>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpen(author)}
                      className="h-7 px-2 text-xs text-slate-700 hover:text-brand-navy cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        author._id &&
                        setDeleteTarget({ id: author._id, name: author.name })
                      }
                      aria-label={`Delete ${author.name}`}
                      className="h-7 w-7 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <SmartPagination
            page={page}
            total={filteredAuthors.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            itemLabel="authors"
          />
        </div>
      )}

      {/* Rich Add / Edit Author Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100">
            <DialogTitle className="font-serif-display text-2xl text-brand-navy">
              {editMode ? `Edit ${selected?.name || "Author"}` : "Add New Author"}
            </DialogTitle>
            <DialogDescription>
              Fill in full editorial profile details shown on the storefront directory and book pages.
            </DialogDescription>
          </DialogHeader>

          <form
            id="author-form"
            onSubmit={handleSave}
            className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
          >
            {/* Portrait Preview + Basic Identity */}
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-28 sm:w-32 shrink-0 space-y-1.5">
                <AuthorAvatar
                  src={form.image}
                  name={form.name || "Author"}
                  aspect="portrait"
                  size="lg"
                  className="w-full rounded-xl ring-1 ring-slate-200 shadow-xs"
                />
                <p className="text-[10px] text-center text-slate-400">
                  Live portrait preview
                </p>
              </div>

              <div className="flex-1 w-full space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="author-name">Full Name *</Label>
                  <Input
                    id="author-name"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    placeholder="e.g., Arundhati Roy"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="author-image">Portrait Image URL</Label>
                  <Input
                    id="author-image"
                    type="url"
                    value={form.image}
                    onChange={(e) => setField("image", e.target.value)}
                    placeholder="https://example.com/portrait.jpg"
                  />
                </div>
                <label className="inline-flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setField("isFeatured", e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-amber-600 accent-amber-600"
                  />
                  <span className="text-sm font-medium text-slate-800 inline-flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    Feature this author in storefront highlights
                  </span>
                </label>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="author-nationality">Nationality</Label>
                <Input
                  id="author-nationality"
                  value={form.nationality}
                  onChange={(e) => setField("nationality", e.target.value)}
                  placeholder="e.g., Indian, British, American"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="author-birth">Birth Date / Years</Label>
                <Input
                  id="author-birth"
                  value={form.birthDate}
                  onChange={(e) => setField("birthDate", e.target.value)}
                  placeholder="e.g., 1961 or 1880–1936"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="author-website">Official Website</Label>
                <Input
                  id="author-website"
                  type="url"
                  value={form.website}
                  onChange={(e) => setField("website", e.target.value)}
                  placeholder="https://authorwebsite.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="author-email">Public / Agent Email</Label>
                <Input
                  id="author-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  placeholder="contact@author.com"
                />
              </div>
            </div>

            {/* Bios */}
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="author-bio">Short Bio (shown on cards)</Label>
                <Textarea
                  id="author-bio"
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setField("bio", e.target.value)}
                  placeholder="Concise 1–2 sentence overview..."
                  className="resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="author-fullbio">Full Biography (profile page)</Label>
                <Textarea
                  id="author-fullbio"
                  rows={4}
                  value={form.fullBio}
                  onChange={(e) => setField("fullBio", e.target.value)}
                  placeholder="Career highlights, literary style, influences, and notable works..."
                />
              </div>
            </div>

            {/* Genres & Awards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="author-genres">Genres (comma-separated)</Label>
                <Input
                  id="author-genres"
                  value={form.genresText}
                  onChange={(e) => setField("genresText", e.target.value)}
                  placeholder="Fiction, Literary, Essays"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="author-awards">Awards (comma-separated)</Label>
                <Input
                  id="author-awards"
                  value={form.awardsText}
                  onChange={(e) => setField("awardsText", e.target.value)}
                  placeholder="Booker Prize, Sahitya Akademi"
                />
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Social Profiles
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <Label htmlFor="author-twitter" className="text-xs">
                    Twitter / X
                  </Label>
                  <Input
                    id="author-twitter"
                    type="url"
                    value={form.twitter}
                    onChange={(e) => setField("twitter", e.target.value)}
                    placeholder="https://x.com/..."
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="author-instagram" className="text-xs">
                    Instagram
                  </Label>
                  <Input
                    id="author-instagram"
                    type="url"
                    value={form.instagram}
                    onChange={(e) => setField("instagram", e.target.value)}
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="author-linkedin" className="text-xs">
                    LinkedIn
                  </Label>
                  <Input
                    id="author-linkedin"
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => setField("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="author-goodreads" className="text-xs">
                    Goodreads
                  </Label>
                  <Input
                    id="author-goodreads"
                    type="url"
                    value={form.goodreads}
                    onChange={(e) => setField("goodreads", e.target.value)}
                    placeholder="https://goodreads.com/author/..."
                  />
                </div>
              </div>
            </div>
          </form>

          <DialogFooter className="px-6 py-4 bg-slate-50 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="author-form"
              disabled={saving}
              className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editMode ? "Save Changes" : "Create Author"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => !isOpen && setDeleteTarget(null)}
        title="Delete author?"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Author"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default AuthorsPage;
