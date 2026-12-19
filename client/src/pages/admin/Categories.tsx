import { useMemo, useState } from "react";
import TableView from "@/components/shared/TableView";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Search, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import type { Category } from "@/types/category";
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/services/category.service";

const CategoriesPage = () => {
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: deleting }] = useDeleteCategoryMutation();
  const { data, isLoading, isError } = useGetCategoriesQuery();

  const total: number = data?.total ?? data?.categories?.length ?? 0;

  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleOpen = (category?: Category) => {
    setSelected(category || null);
    setName(category?.name || "");
    setDescription(category?.description || "");
    setEditMode(Boolean(category));
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }
    try {
      if (editMode && selected?._id) {
        await updateCategory({
          _id: selected._id,
          name: name.trim(),
          description: description.trim(),
        }).unwrap();
        toast.success("Category updated");
      } else {
        await createCategory({
          name: name.trim(),
          description: description.trim(),
        }).unwrap();
        toast.success("Category created");
      }
      setOpen(false);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Operation failed");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id).unwrap();
      toast.success("Category deleted");
      setDeleteTarget(null);
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to delete category");
    }
  };

  const filteredCategories = useMemo(() => {
    const categories: Category[] = data?.categories ?? [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) =>
      [cat.name, cat.description].some((field) =>
        field?.toLowerCase().includes(q)
      )
    );
  }, [searchTerm, data?.categories]);

  const columns = [
    {
      key: "name",
      header: "Category Name",
      render: (cat: Category) => (
        <span className="font-medium text-slate-900">{cat.name}</span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (cat: Category) => (
        <span className="text-slate-600 line-clamp-2 max-w-xl">
          {cat.description || "—"}
        </span>
      ),
    },
  ];

  const saving = creating || updating;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Categories</h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {total} {total === 1 ? "category" : "categories"} configured
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 bg-white"
            />
          </div>
          <Button
            onClick={() => handleOpen()}
            className="bg-brand-navy hover:bg-brand-navy-light text-white h-9 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </Button>
        </div>
      </div>

      <TableView
        data={filteredCategories}
        columns={columns}
        isLoading={isLoading}
        isError={isError}
        showRowNumbers
        emptyMessage="No categories found"
        onEdit={handleOpen}
        onDelete={(id, cat) => setDeleteTarget({ id, name: cat.name })}
        getId={(category) => category._id}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editMode ? "Edit Category" : "Add New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Science Fiction"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary of books in this category"
                className="resize-none"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editMode ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => !isOpen && setDeleteTarget(null)}
        title="Delete category?"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default CategoriesPage;
