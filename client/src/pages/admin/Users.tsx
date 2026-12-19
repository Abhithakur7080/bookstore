import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Users2,
} from "lucide-react";
import { useGetAllUsersQuery } from "@/services/user.service";

const AdminUsersPage = () => {
  const { data, isLoading, isError } = useGetAllUsersQuery();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const users = useMemo(() => data?.data ?? [], [data]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.fullName, u.email, u.phone, u.role].some((field) =>
        field?.toLowerCase().includes(q)
      )
    );
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Users Directory</h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {users.length} registered {users.length === 1 ? "account" : "accounts"}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search name, email, or role..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 h-9 bg-white"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex flex-col items-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
            <span className="text-sm">Loading users...</span>
          </div>
        ) : isError ? (
          <div className="py-16 flex flex-col items-center gap-2 text-red-600">
            <AlertCircle className="w-6 h-6" />
            <span className="text-sm font-medium">
              Unable to load users directory.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-slate-50">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    User
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    Phone
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    Role
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    Verification
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    Newsletter
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-14">
                      <Users2 className="w-9 h-9 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm font-medium text-slate-600">
                        No matching users found
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedUsers.map((user) => {
                    const name =
                      user.fullName || user.email?.split("@")[0] || "User";
                    const initials = name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <TableRow
                        key={user._id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                      >
                        <TableCell className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-brand-navy/10 text-brand-navy text-xs font-semibold flex items-center justify-center shrink-0">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 px-5 text-sm text-slate-600 tabular-nums">
                          {user.phone || "—"}
                        </TableCell>
                        <TableCell className="py-3.5 px-5">
                          <Badge
                            variant={
                              user.role === "admin" ? "default" : "secondary"
                            }
                            className={
                              user.role === "admin"
                                ? "bg-brand-navy text-white hover:bg-brand-navy uppercase text-[10px]"
                                : "uppercase text-[10px]"
                            }
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5 px-5">
                          {user.isVerified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3" />
                              Pending
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="py-3.5 px-5 text-xs text-slate-600">
                          {user.preferences?.newsletterSubscribed
                            ? "Subscribed"
                            : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500 tabular-nums">
            Showing {paginatedUsers.length} of {filteredUsers.length} users
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
