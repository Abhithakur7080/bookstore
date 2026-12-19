import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Pencil,
  Plus,
  Trash2,
  Search,
  RotateCcw,
  BookOpen,
  LayoutGrid,
  List,
  Star,
  Loader2,
} from "lucide-react";
import type { Book, BookCreateInput } from "@/types/book";
import type { Category } from "@/types/category";
import type { Author } from "@/types/author";
import { useGetCategoriesQuery } from "@/services/category.service";
import { useGetAuthorsQuery } from "@/services/author.service";
import {
  useCreateBookMutation,
  useDeleteBookMutation,
  useGetBooksQuery,
  useToggleFeaturedMutation,
  useUpdateBookMutation,
} from "@/services/book.service";
import { BookCover } from "@/components/shared/BookCover";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { SmartPagination } from "@/components/shared/SmartPagination";
import { formatINR } from "@/lib/format";
import toast from "react-hot-toast";

const PAGE_SIZE = 8;

const emptyBookForm: BookCreateInput = {
  title: "",
  author: "",
  categories: [],
  coverImage: "",
  price: 0,
  description: "",
  publisher: "",
  ISBN: "",
  publishedDate: new Date().toISOString().slice(0, 10),
  stock: 0,
  pages: 0,
  language: "English",
  edition: "",
  discountPrice: 0,
  tags: [],
  isFeatured: false,
};

interface BookFormProps {
  formData: BookCreateInput;
  setFormData: React.Dispatch<React.SetStateAction<BookCreateInput>>;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
  isEdit: boolean;
  authors: Author[];
  categories: Category[];
  onCancel: () => void;
}

const BookForm: React.FC<BookFormProps> = ({
  formData,
  setFormData,
  onSubmit,
  saving,
  isEdit,
  authors,
  categories,
  onCancel,
}) => {
  const toggleCategory = (catId: string) => {
    setFormData((prev) => {
      const exists = prev.categories.includes(catId);
      return {
        ...prev,
        categories: exists
          ? prev.categories.filter((c) => c !== catId)
          : [...prev.categories, catId],
      };
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 pt-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="book-title">Title *</Label>
          <Input
            id="book-title"
            required
            placeholder="e.g., Atomic Habits"
            value={formData.title}
            onChange={(e) =>
              setFormData((p) => ({ ...p, title: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label>Author *</Label>
          <Select
            value={formData.author || undefined}
            onValueChange={(val) => setFormData((p) => ({ ...p, author: val }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select author" />
            </SelectTrigger>
            <SelectContent>
              {authors.map((a) => (
                <SelectItem key={a._id} value={a._id || ""}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-publisher">Publisher</Label>
          <Input
            id="book-publisher"
            placeholder="e.g., Penguin Random House"
            value={formData.publisher}
            onChange={(e) =>
              setFormData((p) => ({ ...p, publisher: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-isbn">ISBN</Label>
          <Input
            id="book-isbn"
            placeholder="978-0-00-000000-0"
            value={formData.ISBN}
            onChange={(e) =>
              setFormData((p) => ({ ...p, ISBN: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-date">Published Date</Label>
          <Input
            id="book-date"
            type="date"
            value={formData.publishedDate ? formData.publishedDate.slice(0, 10) : ""}
            onChange={(e) =>
              setFormData((p) => ({ ...p, publishedDate: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-price">Price (₹) *</Label>
          <Input
            id="book-price"
            type="number"
            min={0}
            required
            value={formData.price}
            onChange={(e) =>
              setFormData((p) => ({ ...p, price: Number(e.target.value) }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-discount">Discount Price (₹)</Label>
          <Input
            id="book-discount"
            type="number"
            min={0}
            value={formData.discountPrice || 0}
            onChange={(e) =>
              setFormData((p) => ({
                ...p,
                discountPrice: Number(e.target.value),
              }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-stock">Stock Quantity *</Label>
          <Input
            id="book-stock"
            type="number"
            min={0}
            required
            value={formData.stock}
            onChange={(e) =>
              setFormData((p) => ({ ...p, stock: Number(e.target.value) }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-pages">Pages</Label>
          <Input
            id="book-pages"
            type="number"
            min={0}
            value={formData.pages}
            onChange={(e) =>
              setFormData((p) => ({ ...p, pages: Number(e.target.value) }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-lang">Language</Label>
          <Input
            id="book-lang"
            placeholder="English"
            value={formData.language}
            onChange={(e) =>
              setFormData((p) => ({ ...p, language: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="book-edition">Edition</Label>
          <Input
            id="book-edition"
            placeholder="e.g., 2nd Hardcover Edition"
            value={formData.edition || ""}
            onChange={(e) =>
              setFormData((p) => ({ ...p, edition: e.target.value }))
            }
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="book-cover">Cover Image URL</Label>
          <Input
            id="book-cover"
            type="url"
            placeholder="https://..."
            value={formData.coverImage}
            onChange={(e) =>
              setFormData((p) => ({ ...p, coverImage: e.target.value }))
            }
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label>Categories</Label>
          <div className="flex flex-wrap gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50/70 max-h-32 overflow-y-auto">
            {categories.length === 0 ? (
              <span className="text-xs text-slate-400">
                No categories available. Create one first.
              </span>
            ) : (
              categories.map((cat) => {
                const catId = cat._id || "";
                const checked = formData.categories.includes(catId);
                return (
                  <label
                    key={catId}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                      checked
                        ? "bg-brand-navy text-white border-brand-navy"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleCategory(catId)}
                      className="sr-only"
                    />
                    {cat.name}
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="book-desc">Description</Label>
          <Textarea
            id="book-desc"
            rows={3}
            placeholder="Synopsis or editorial description..."
            className="resize-none"
            value={formData.description}
            onChange={(e) =>
              setFormData((p) => ({ ...p, description: e.target.value }))
            }
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-2 pt-1">
          <Checkbox
            id="book-featured"
            checked={Boolean(formData.isFeatured)}
            onCheckedChange={(checked) =>
              setFormData((p) => ({ ...p, isFeatured: Boolean(checked) }))
            }
          />
          <Label htmlFor="book-featured" className="text-sm font-medium cursor-pointer">
            Highlight as a featured book on the storefront
          </Label>
        </div>
      </div>

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving}
          className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {isEdit ? "Save Changes" : "Create Book"}
        </Button>
      </DialogFooter>
    </form>
  );
};

const AdminBooksPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [authorFilter, setAuthorFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BookCreateInput>(emptyBookForm);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: authorsData } = useGetAuthorsQuery();
  const { data: booksData, isLoading, refetch } = useGetBooksQuery({
    page,
    limit: PAGE_SIZE,
    search,
    category: categoryFilter,
    author: authorFilter,
    price: 100000,
    rating: 0,
  });

  const [createBook, { isLoading: creating }] = useCreateBookMutation();
  const [updateBook, { isLoading: updating }] = useUpdateBookMutation();
  const [deleteBook, { isLoading: deleting }] = useDeleteBookMutation();
  const [toggleFeatured] = useToggleFeaturedMutation();

  const categories: Category[] = categoriesData?.categories ?? [];
  const authors: Author[] = authorsData?.authors ?? [];
  const books: Book[] = booksData?.books ?? [];
  const totalBooks = booksData?.total ?? books.length;

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyBookForm);
    setDialogOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditingId(book._id);
    setFormData({
      title: book.title || "",
      author: book.author?._id || "",
      categories: book.categories?.map((c) => c._id || "").filter(Boolean) || [],
      coverImage: book.coverImage || "",
      price: book.price || 0,
      discountPrice: book.discountPrice || 0,
      description: book.description || "",
      publisher: book.publisher || "",
      ISBN: book.ISBN || "",
      publishedDate: book.publishedDate
        ? book.publishedDate.slice(0, 10)
        : "",
      stock: book.stock || 0,
      pages: book.pages || 0,
      language: book.language || "English",
      edition: book.edition || "",
      tags: book.tags || [],
      isFeatured: Boolean(book.isFeatured),
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.author) {
      toast.error("Please select an author");
      return;
    }
    try {
      if (editingId) {
        await updateBook({ _id: editingId, ...formData }).unwrap();
        toast.success("Book updated successfully");
      } else {
        await createBook(formData).unwrap();
        toast.success("Book added to catalog");
      }
      await refetch();
      setDialogOpen(false);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to save book");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBook(deleteTarget.id).unwrap();
      toast.success("Book deleted from catalog");
      setDeleteTarget(null);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to delete book");
    }
  };

  const handleToggleFeatured = async (book: Book) => {
    try {
      await toggleFeatured(book._id).unwrap();
      toast.success(
        book.isFeatured
          ? `Removed "${book.title}" from featured`
          : `Marked "${book.title}" as featured`
      );
    } catch {
      toast.error("Could not update featured status");
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setAuthorFilter("all");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Books Catalog</h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {totalBooks} {totalBooks === 1 ? "title" : "titles"} in inventory
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-brand-navy hover:bg-brand-navy-light text-white h-9 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Book
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
          <Input
            placeholder="Search books, authors, or ISBN..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 h-9 bg-slate-50 border-slate-200 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <Select
            value={categoryFilter}
            onValueChange={(v) => {
              setCategoryFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44 h-9 bg-white">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id || ""}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={authorFilter}
            onValueChange={(v) => {
              setAuthorFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44 h-9 bg-white">
              <SelectValue placeholder="Author" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Authors</SelectItem>
              {authors.map((a) => (
                <SelectItem key={a._id} value={a._id || ""}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="h-9 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>

          <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200/70">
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
          </div>
        </div>
      </div>

      {/* Table / Grid View */}
      {viewMode === "table" ? (
        <div className="bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-slate-50">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4">
                    Book
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4">
                    Author
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4">
                    Categories
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4">
                    Price
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4">
                    Stock
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4 text-center">
                    Featured
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-4 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-14">
                      <Loader2 className="w-6 h-6 animate-spin text-brand-navy mx-auto" />
                    </TableCell>
                  </TableRow>
                ) : books.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-14">
                      <BookOpen className="w-9 h-9 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm font-medium text-slate-600">
                        No books found
                      </p>
                      <p className="text-xs text-slate-400">
                        Adjust your filters or add a new title.
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  books.map((book) => (
                    <TableRow
                      key={book._id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                    >
                      <TableCell className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-10 shrink-0 rounded overflow-hidden border border-slate-100 bg-brand-sand/40">
                            <BookCover
                              src={book.coverImage}
                              alt={book.title}
                              className="bg-transparent"
                            />
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openEdit(book)}
                              className="text-sm font-semibold text-slate-900 hover:text-brand-navy text-left line-clamp-1 cursor-pointer"
                            >
                              {book.title}
                            </button>
                            <p className="text-[11px] font-mono text-slate-400 truncate">
                              {book.ISBN || book.publisher || "—"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-sm text-slate-700 whitespace-nowrap">
                        {book.author?.name || "—"}
                      </TableCell>
                      <TableCell className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {book.categories?.slice(0, 2).map((cat) => (
                            <Badge
                              key={cat._id}
                              variant="secondary"
                              className="text-[11px] font-medium"
                            >
                              {cat.name}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="py-3 px-4 tabular-nums">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-900">
                            {formatINR(book.discountPrice || book.price)}
                          </span>
                          {book.discountPrice &&
                            book.discountPrice > 0 &&
                            book.discountPrice < book.price && (
                              <span className="text-[11px] text-slate-400 line-through">
                                {formatINR(book.price)}
                              </span>
                            )}
                        </div>
                      </TableCell>
                      <TableCell className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tabular-nums ${
                            book.stock === 0
                              ? "bg-red-50 text-red-700"
                              : book.stock <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {book.stock}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(book)}
                          aria-label={
                            book.isFeatured
                              ? "Remove from featured"
                              : "Mark as featured"
                          }
                          className="p-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              book.isFeatured
                                ? "text-amber-500 fill-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      </TableCell>
                      <TableCell className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEdit(book)}
                            aria-label={`Edit ${book.title}`}
                            className="h-8 w-8 text-slate-500 hover:text-brand-navy hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              setDeleteTarget({ id: book._id, title: book.title })
                            }
                            aria-label={`Delete ${book.title}`}
                            className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-xl bg-white border border-slate-200 animate-pulse"
                />
              ))
            : books.map((book) => (
                <div
                  key={book._id}
                  className="bg-white border border-slate-200/80 rounded-xl overflow-hidden flex flex-col shadow-xs"
                >
                  <div className="relative bg-brand-sand/50 p-4">
                    <BookCover
                      src={book.coverImage}
                      alt={book.title}
                      className="max-h-48 mx-auto bg-transparent"
                    />
                    {book.isFeatured && (
                      <Badge className="absolute top-3 right-3 bg-brand-navy text-white text-[10px]">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                      {book.author?.name || "—"}
                    </p>
                    <div className="flex items-center justify-between pt-1 mt-auto">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(book.discountPrice || book.price)}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        Stock: {book.stock}
                      </span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(book)}
                        className="flex-1 h-8 text-xs cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setDeleteTarget({ id: book._id, title: book.title })
                        }
                        className="h-8 text-xs text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      )}

      {/* Pagination */}
      <SmartPagination
        page={page}
        total={totalBooks}
        pageSize={PAGE_SIZE}
        itemLabel="books"
        onPageChange={(nextPage) => {
          setPage(nextPage);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Book Details" : "Add New Book"}
            </DialogTitle>
          </DialogHeader>
          <BookForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            saving={creating || updating}
            isEdit={Boolean(editingId)}
            authors={authors}
            categories={categories}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => !isOpen && setDeleteTarget(null)}
        title="Delete book from catalog?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete Book"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default AdminBooksPage;
