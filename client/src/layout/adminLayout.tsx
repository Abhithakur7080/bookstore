import { useEffect, useState } from "react";
import {
  Menu,
  LogOut,
  BarChart2,
  Book,
  Users2,
  Mail,
  Boxes,
  PenLine,
  ExternalLink,
  Loader2,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useLocation, Link, Outlet, useNavigate } from "react-router-dom";
import { useLogoutMutation } from "@/services/auth.service";
import { useMeQuery } from "@/services/user.service";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const SIDEBAR_STORAGE_KEY = "adminSidebarCollapsed";

const navGroups = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", icon: BarChart2, to: "/admin/dashboard" },
    ],
  },
  {
    label: "Catalog",
    items: [
      { label: "Books", icon: Book, to: "/admin/books" },
      { label: "Categories", icon: Boxes, to: "/admin/categories" },
      { label: "Authors", icon: PenLine, to: "/admin/authors" },
    ],
  },
  {
    label: "Customers",
    items: [
      { label: "Users", icon: Users2, to: "/admin/users" },
      { label: "Mail Center", icon: Mail, to: "/admin/newsletters" },
    ],
  },
];

const routeTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard Overview",
  "/admin/books": "Books Inventory",
  "/admin/categories": "Categories",
  "/admin/authors": "Authors",
  "/admin/users": "Users Directory",
  "/admin/newsletters": "Mail Center",
};

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();
  const { data, refetch } = useMeQuery();
  const { isAdmin, isAuthenticated, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const user = data?.user as { fullName?: string; email?: string } | undefined;
  const displayName = user?.fullName || user?.email?.split("@")[0] || "Admin";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Keyboard shortcut: Ctrl+B / Cmd+B toggles desktop sidebar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (!isLoading && isAuthenticated && !isAdmin) {
      navigate("/forbidden", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, isAdmin]);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      await refetch();
      toast.success("Signed out of admin console");
      navigate("/");
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
        <span className="text-sm text-slate-600 font-medium">
          Loading Admin Console...
        </span>
      </div>
    );
  }

  const pageTitle =
    Object.entries(routeTitles).find(([path]) =>
      location.pathname.startsWith(path)
    )?.[1] || "Admin Console";

  const SidebarContent = ({
    onNavigate,
    isCollapsed = false,
    showCollapseButton = false,
  }: {
    onNavigate?: () => void;
    isCollapsed?: boolean;
    showCollapseButton?: boolean;
  }) => (
    <div className="flex flex-col h-full bg-brand-navy text-slate-200 overflow-x-hidden">
      {/* Brand Header */}
      <div
        className={cn(
          "h-16 flex items-center border-b border-white/10 shrink-0 transition-all",
          isCollapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          to="/admin/dashboard"
          onClick={onNavigate}
          title={isCollapsed ? "Book Store Admin" : undefined}
          className={cn(
            "flex items-center gap-2.5 min-w-0",
            isCollapsed && "justify-center"
          )}
        >
          <span className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          {!isCollapsed && (
            <div className="leading-tight truncate">
              <p className="text-sm font-semibold text-white truncate">
                Book Store
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Admin Console
              </p>
            </div>
          )}
        </Link>

        {showCollapseButton && !isCollapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Collapse sidebar (Ctrl+B)"
            aria-label="Collapse sidebar"
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden py-5",
          isCollapsed ? "px-2 space-y-4" : "px-3 space-y-6"
        )}
      >
        {navGroups.map((group, groupIdx) => (
          <div key={group.label} className="space-y-1">
            {isCollapsed ? (
              groupIdx > 0 && <div className="h-px bg-white/10 mx-2 mb-3" />
            ) : (
              <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const isActive = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  title={isCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  className={cn(
                    "group relative flex items-center rounded-lg text-sm font-medium transition-colors",
                    isCollapsed
                      ? "justify-center h-10 w-10 mx-auto"
                      : "gap-3 px-3 py-2",
                    isActive
                      ? "bg-white/12 text-white"
                      : "text-slate-300 hover:bg-white/6 hover:text-white"
                  )}
                >
                  {isActive && (
                    <span
                      className={cn(
                        "absolute left-0 rounded-r bg-brand-amber",
                        isCollapsed
                          ? "-left-2 top-2 bottom-2 w-1"
                          : "top-1.5 bottom-1.5 w-0.5"
                      )}
                    />
                  )}
                  <item.icon
                    className={cn(
                      "w-[18px] h-[18px] shrink-0",
                      isActive
                        ? "text-amber-400"
                        : "text-slate-400 group-hover:text-white"
                    )}
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Footer */}
      <div
        className={cn(
          "border-t border-white/10 space-y-1.5 shrink-0",
          isCollapsed ? "p-2 flex flex-col items-center" : "p-3"
        )}
      >
        {showCollapseButton && isCollapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Expand sidebar (Ctrl+B)"
            aria-label="Expand sidebar"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer mb-1"
          >
            <PanelLeftOpen className="w-[18px] h-[18px]" />
          </button>
        )}

        <Link
          to="/"
          onClick={onNavigate}
          title={isCollapsed ? "View Storefront" : undefined}
          aria-label="View Storefront"
          className={cn(
            "flex items-center rounded-lg text-xs font-medium text-slate-300 hover:bg-white/6 hover:text-white transition-colors",
            isCollapsed
              ? "justify-center w-10 h-10"
              : "justify-between px-3 py-2"
          )}
        >
          {!isCollapsed && <span>View Storefront</span>}
          <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? "Sign Out" : undefined}
          aria-label="Sign Out"
          className={cn(
            "flex items-center rounded-lg text-xs font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer",
            isCollapsed
              ? "justify-center w-10 h-10"
              : "w-full gap-2.5 px-3 py-2"
          )}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out z-30",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <SidebarContent isCollapsed={collapsed} showCollapseButton />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden shrink-0"
                  aria-label="Open admin navigation"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 border-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Admin Navigation</SheetTitle>
                </SheetHeader>
                <SidebarContent onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            {/* Desktop Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCollapsed}
              title={
                collapsed
                  ? "Expand sidebar (Ctrl+B)"
                  : "Collapse sidebar (Ctrl+B)"
              }
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex h-8 w-8 text-slate-500 hover:text-brand-navy hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </Button>

            <h1 className="text-lg font-semibold text-slate-900 truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-brand-navy px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              Storefront
              <ExternalLink className="w-3 h-3" />
            </Link>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <span className="w-8 h-8 rounded-full bg-brand-navy text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {user?.email || "Administrator"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Routed Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
