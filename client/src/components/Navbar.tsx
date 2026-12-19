import { useState } from "react";
import {
  ShoppingBag,
  LogIn,
  Menu,
  Package,
  LogOut,
  BarChart2,
  Book,
  Users2,
  Boxes,
  PenLine,
  FileText,
  ChevronDown,
  Truck,
  X,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { logo } from "@/assets";
import { Separator } from "./ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useAuth } from "@/hooks/useAuth";
import { useLogoutMutation } from "@/services/auth.service";
import { useMeQuery } from "@/services/user.service";
import { useCart } from "@/hooks/useCart";
import { useDispatch } from "react-redux";
import { clearCart } from "@/features/cartSlice";
import toast from "react-hot-toast";
import SearchAutocomplete from "./shared/SearchAutocomplete";
import { useAuthModal } from "./auth/AuthModalContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `relative px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
    isActive
      ? "text-brand-navy bg-slate-100/90"
      : "text-slate-600 hover:text-brand-navy hover:bg-slate-50"
  }`;

const Navbar = () => {
  const { isAuthenticated, isAdmin, data: authData } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { totalCount: cartCount = 0 } = useCart();
  const [logout] = useLogoutMutation();
  const { refetch } = useMeQuery();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  const user = authData?.user as
    | { fullName?: string; email?: string; role?: string }
    | undefined;
  const displayName = user?.fullName || user?.email?.split("@")[0] || "Account";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      await refetch();
      dispatch(clearCart());
      localStorage.removeItem("redirectAfterLogin");
      setAccountOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      navigate("/");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  return (
    <header className="w-full fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(11,43,75,0.04)]">
      {/* Subtle Top Announcement Strip */}
      {showAnnouncement && (
        <div className="bg-brand-navy text-white text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 truncate mx-auto sm:mx-0">
              <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate text-slate-100">
                Free standard shipping on orders over{" "}
                <strong className="font-semibold text-white">₹500</strong> — 30-day
                hassle-free returns
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-slate-300 shrink-0">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                Secure Checkout
              </span>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Nav Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy rounded-md"
          aria-label="Book Store Home"
        >
          <img
            src={logo}
            alt="Book Store"
            className="h-10 sm:h-11 w-auto object-contain"
          />
        </Link>

        {/* Center: Primary Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Primary navigation"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/authors" className={navLinkClass}>
            Authors
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Quick Search with Suggestions & Recents (Desktop) */}
        <SearchAutocomplete className="hidden md:block flex-1 max-w-sm" />

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Cart */}
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            className="inline-flex items-center gap-2.5 h-9 px-2.5 sm:px-3 rounded-lg text-slate-700 hover:text-brand-navy hover:bg-slate-100 transition-colors"
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full bg-brand-amber text-white text-[10px] font-bold leading-none tabular-nums ring-2 ring-white shadow-xs">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </span>
            <span className="hidden xl:inline text-sm font-medium">Cart</span>
          </Link>

          {/* Account Menu (Desktop) */}
          {isAuthenticated ? (
            <Popover open={accountOpen} onOpenChange={setAccountOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="hidden md:inline-flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  aria-label="Open account menu"
                >
                  <span className="w-6 h-6 rounded-full bg-brand-navy text-white text-[11px] font-semibold flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="text-sm font-medium text-slate-800 max-w-[100px] truncate hidden sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-60 p-1.5 shadow-lg border-slate-200">
                <div className="px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {displayName}
                    </p>
                    {isAdmin && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                        Admin
                      </span>
                    )}
                  </div>
                  {user?.email && (
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {user.email}
                    </p>
                  )}
                </div>
                <Separator className="my-1" />

                <div className="flex flex-col gap-0.5 text-sm">
                  <Link
                    to="/orders"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                  >
                    <Package className="w-4 h-4 text-slate-500" />
                    My Orders
                  </Link>

                  {isAdmin && (
                    <>
                      <Separator className="my-1" />
                      <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Administration
                      </p>
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <BarChart2 className="w-4 h-4 text-slate-500" />
                        Dashboard
                      </Link>
                      <Link
                        to="/admin/books"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <Book className="w-4 h-4 text-slate-500" />
                        Manage Books
                      </Link>
                      <Link
                        to="/admin/categories"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <Boxes className="w-4 h-4 text-slate-500" />
                        Categories
                      </Link>
                      <Link
                        to="/admin/authors"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <PenLine className="w-4 h-4 text-slate-500" />
                        Authors
                      </Link>
                      <Link
                        to="/admin/users"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <Users2 className="w-4 h-4 text-slate-500" />
                        Users
                      </Link>
                      <Link
                        to="/admin/newsletters"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-navy transition-colors"
                      >
                        <FileText className="w-4 h-4 text-slate-500" />
                        Newsletters
                      </Link>
                    </>
                  )}

                  <Separator className="my-1" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openAuthModal("login")}
                className="text-slate-700 cursor-pointer"
              >
                Sign In
              </Button>
              <Button
                size="sm"
                onClick={() => openAuthModal("signup")}
                className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
              >
                Create Account
              </Button>
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] flex flex-col p-0">
              <SheetHeader className="px-5 py-4 border-b border-slate-100 text-left">
                <SheetTitle>
                  <img src={logo} alt="Book Store" className="h-9 w-auto" />
                </SheetTitle>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                {/* Mobile Search with Suggestions & Recents */}
                <SearchAutocomplete
                  placeholder="Search books..."
                  inputClassName="h-10"
                  onNavigate={() => setMobileOpen(false)}
                />

                {/* Primary links */}
                <nav className="flex flex-col gap-1">
                  {[
                    { to: "/", label: "Home", end: true },
                    { to: "/shop", label: "Shop Catalog" },
                    { to: "/authors", label: "Authors" },
                    { to: "/cart", label: `Shopping Cart (${cartCount})` },
                    { to: "/orders", label: "My Orders" },
                    { to: "/contact", label: "Contact Support" },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-brand-navy text-white"
                            : "text-slate-700 hover:bg-slate-100"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>

                {isAdmin && (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                        Admin Console
                      </p>
                      <NavLink
                        to="/admin/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <BarChart2 className="w-4 h-4 text-slate-500" />
                        Dashboard
                      </NavLink>
                      <NavLink
                        to="/admin/books"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Book className="w-4 h-4 text-slate-500" />
                        Manage Books
                      </NavLink>
                    </div>
                  </>
                )}
              </div>

              <div className="p-4 border-t border-slate-100 space-y-2">
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-2.5 px-2 pb-2">
                      <span className="w-8 h-8 rounded-full bg-brand-navy text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {displayName}
                        </p>
                        {user?.email && (
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleLogout}
                      className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("login");
                      }}
                      className="cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </Button>
                    <Button
                      className="bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("signup");
                      }}
                    >
                      Join Free
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
