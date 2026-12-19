import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, X } from "lucide-react";
import { BookCover } from "@/components/shared/BookCover";
import { StarRating } from "@/components/shared/StarRating";
import toast from "react-hot-toast";

const allCategories = [
  "Self-help",
  "Psychology",
  "Productivity",
  "Fiction",
  "Biography",
];

const allAuthors = [
  "James Clear",
  "Cal Newport",
  "Stephen King",
  "Mark Manson",
  "J.K. Rowling",
];

const AdminBookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState({
    id: id || "1",
    title: "Atomic Habits",
    author: "James Clear",
    description:
      "Atomic Habits is a guide to building good habits and breaking bad ones through tiny, compounding changes.",
    image:
      "https://m.media-amazon.com/images/I/81Ls+SBCLiL._AC_UF1000,1000_QL80_.jpg",
    price: 499,
    rating: 4.5,
    categories: ["Self-help", "Psychology"],
  });
  const [newCategory, setNewCategory] = useState("");

  const updateField = <K extends keyof typeof book>(
    field: K,
    value: (typeof book)[K]
  ) => {
    setBook((prev) => ({ ...prev, [field]: value }));
  };

  const addCategory = () => {
    if (newCategory && !book.categories.includes(newCategory)) {
      updateField("categories", [...book.categories, newCategory]);
    }
    setNewCategory("");
  };

  const removeCategory = (cat: string) => {
    updateField(
      "categories",
      book.categories.filter((c) => c !== cat)
    );
  };

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <Link
          to="/admin/books"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-navy"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Books
        </Link>
        <h2 className="text-xl font-semibold text-slate-900">Edit Book</h2>
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
          <BookCover src={book.image} alt={book.title} className="rounded-lg" />
        </div>

        <div className="md:col-span-8 bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={book.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Author</Label>
            <Select
              value={book.author}
              onValueChange={(val) => updateField("author", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select author" />
              </SelectTrigger>
              <SelectContent>
                {allAuthors.map((author) => (
                  <SelectItem key={author} value={author}>
                    {author}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="image">Cover Image URL</Label>
            <Input
              id="image"
              value={book.image}
              onChange={(e) => updateField("image", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (₹)</Label>
              <Input
                id="price"
                type="number"
                value={book.price}
                onChange={(e) => updateField("price", Number(e.target.value))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rating">Rating (0–5)</Label>
              <Input
                id="rating"
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={book.rating}
                onChange={(e) => updateField("rating", Number(e.target.value))}
              />
              <StarRating rating={book.rating} size="xs" showValue />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Categories</Label>
            <div className="flex gap-2">
              <Select onValueChange={setNewCategory} value={newCategory}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {allCategories
                    .filter((cat) => !book.categories.includes(cat))
                    .map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={addCategory}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {book.categories.map((cat) => (
                <Badge
                  key={cat}
                  variant="secondary"
                  className="inline-flex items-center gap-1 pr-1.5"
                >
                  {cat}
                  <button
                    type="button"
                    onClick={() => removeCategory(cat)}
                    className="hover:text-red-600 cursor-pointer"
                    aria-label={`Remove ${cat}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              value={book.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>

          <Button
            className="w-full bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
            onClick={() => toast.success("Changes preview saved")}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </section>
  );
};

export default AdminBookDetails;
