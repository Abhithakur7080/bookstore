import { Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  Boxes,
  Mail,
  ArrowRight,
  Star,
  AlertTriangle,
  PenLine,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetBooksQuery } from "@/services/book.service";
import { useGetCategoriesQuery } from "@/services/category.service";
import { useGetAuthorsQuery } from "@/services/author.service";
import {
  useGetAllUsersQuery,
  useGetNewsletterSubscribersQuery,
} from "@/services/user.service";
import { formatINR } from "@/lib/format";

const Dashboard = () => {
  const { data: booksData, isLoading: loadingBooks } = useGetBooksQuery({
    page: 1,
    limit: 50,
    price: 10000,
    rating: 0,
  });
  const { data: categoriesData, isLoading: loadingCategories } =
    useGetCategoriesQuery();
  const { data: authorsData } = useGetAuthorsQuery();
  const { data: usersData, isLoading: loadingUsers } = useGetAllUsersQuery();
  const { data: subscribersData } = useGetNewsletterSubscribersQuery();

  const books = booksData?.books ?? [];
  const totalBooks = booksData?.total ?? books.length;
  const categories = categoriesData?.categories ?? [];
  const totalCategories = categoriesData?.total ?? categories.length;
  const totalAuthors =
    authorsData?.total ?? authorsData?.authors?.length ?? 0;
  const totalUsers = usersData?.data?.length ?? 0;
  const totalSubscribers =
    subscribersData?.data?.count ??
    subscribersData?.data?.subscribers?.length ??
    0;

  const lowStockBooks = books.filter((b) => b.stock <= 5);
  const featuredCount = books.filter((b) => b.isFeatured).length;

  // Real category distribution calculated from fetched catalog
  const categoryCounts = categories
    .map((cat) => ({
      name: cat.name,
      count: books.filter((b) =>
        b.categories?.some((c) => c._id === cat._id)
      ).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  const kpis = [
    {
      label: "Total Books",
      value: loadingBooks ? "—" : totalBooks.toLocaleString("en-IN"),
      meta: `${featuredCount} featured`,
      icon: BookOpen,
      to: "/admin/books",
    },
    {
      label: "Registered Users",
      value: loadingUsers ? "—" : totalUsers.toLocaleString("en-IN"),
      meta: "Active accounts",
      icon: Users,
      to: "/admin/users",
    },
    {
      label: "Categories & Authors",
      value: loadingCategories ? "—" : `${totalCategories} / ${totalAuthors}`,
      meta: "Catalog taxonomy",
      icon: Boxes,
      to: "/admin/categories",
    },
    {
      label: "Newsletter Subscribers",
      value: totalSubscribers.toLocaleString("en-IN"),
      meta: "Opted-in readers",
      icon: Mail,
      to: "/admin/newsletters",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Intro Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Store Overview
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Live snapshot of your bookstore inventory, taxonomy, and audience.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild className="bg-white">
            <Link to="/admin/authors">
              <PenLine className="w-3.5 h-3.5" />
              Authors
            </Link>
          </Button>
          <Button
            size="sm"
            asChild
            className="bg-brand-navy hover:bg-brand-navy-light text-white"
          >
            <Link to="/admin/books">
              Manage Books
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, meta, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-brand-navy tabular-nums">
                  {value}
                </p>
              </div>
              <span className="w-9 h-9 rounded-lg bg-slate-100 text-brand-navy flex items-center justify-center group-hover:bg-brand-navy group-hover:text-white transition-colors">
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-3">{meta}</p>
          </Link>
        ))}
      </div>

      {/* Middle Row: Low Stock Alert + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Catalog */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Catalog Titles
            </h3>
            <Link
              to="/admin/books"
              className="text-xs font-medium text-brand-navy hover:text-brand-amber inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-6">Title</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-sm text-slate-400"
                    >
                      {loadingBooks
                        ? "Loading books..."
                        : "No books found in catalog."}
                    </td>
                  </tr>
                ) : (
                  books.slice(0, 6).map((book) => (
                    <tr
                      key={book._id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 line-clamp-1">
                            {book.title}
                          </span>
                          {book.isFeatured && (
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {book.author?.name || "—"}
                      </td>
                      <td className="py-3 px-4 font-medium tabular-nums">
                        {formatINR(book.discountPrice || book.price)}
                      </td>
                      <td className="py-3 px-4 tabular-nums">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            book.stock === 0
                              ? "bg-red-50 text-red-700"
                              : book.stock <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {book.stock} in stock
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <Badge
                          variant={book.isFeatured ? "default" : "secondary"}
                          className={
                            book.isFeatured
                              ? "bg-brand-navy text-white hover:bg-brand-navy"
                              : ""
                          }
                        >
                          {book.isFeatured ? "Featured" : "Standard"}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Category Distribution & Low Stock */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Top Categories
            </h3>
            {categoryCounts.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                No category data available yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {categoryCounts.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate">
                        {cat.name}
                      </span>
                      <span className="text-slate-500 tabular-nums shrink-0">
                        {cat.count} {cat.count === 1 ? "book" : "books"}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-navy transition-all duration-500"
                        style={{
                          width: `${Math.max(
                            cat.count > 0 ? 8 : 0,
                            Math.round((cat.count / maxCatCount) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Low Stock Attention
              </h3>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full tabular-nums">
                {lowStockBooks.length}
              </span>
            </div>
            {lowStockBooks.length === 0 ? (
              <p className="text-xs text-slate-500">
                All catalog items are sufficiently stocked.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lowStockBooks.slice(0, 4).map((b) => (
                  <li
                    key={b._id}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-700 truncate">
                      {b.title}
                    </span>
                    <span className="text-red-600 font-semibold tabular-nums shrink-0">
                      {b.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
