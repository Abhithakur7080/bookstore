import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Mail,
  MapPin,
  Phone,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  useMeQuery,
  useToggleNewsletterMutation,
} from "@/services/user.service";
import toast from "react-hot-toast";

const Footer = () => {
  const { data, isLoading: loadingUser, refetch } = useMeQuery();
  const [toggleNewsletter, { isLoading }] = useToggleNewsletterMutation();

  const user = data?.user as
    | { email?: string; preferences?: { newsletterSubscribed?: boolean } }
    | undefined;
  const email = user?.email || "";
  const isLoggedIn = Boolean(email);
  const subscribed = user?.preferences?.newsletterSubscribed || false;

  const handleSubscribe = async () => {
    try {
      await toggleNewsletter({ subscribed: !subscribed }).unwrap();
      await refetch();
      toast.success(
        subscribed
          ? "You have been unsubscribed from the newsletter."
          : "Subscribed! Weekly book picks are on their way."
      );
    } catch {
      toast.error("Unable to update preference. Please try again.");
    }
  };

  return (
    <footer className="bg-brand-navy text-slate-300 mt-auto border-t border-slate-800/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <Link to="/" className="inline-flex items-center gap-2.5 group">
                <span className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                </span>
                <span className="font-serif-display text-2xl font-semibold text-white tracking-tight">
                  Book Store
                </span>
              </Link>
              <p className="text-sm text-slate-300/90 leading-relaxed max-w-sm">
                Curated fiction, non-fiction, business, and timeless classics delivered
                across India. Thoughtfully packed, transparently priced.
              </p>
            </div>

            {/* Newsletter Box */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 max-w-md space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white">Weekly Reading Digest</p>
                {subscribed && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                    <Check className="w-3 h-3" />
                    Subscribed
                  </span>
                )}
              </div>

              {isLoggedIn ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="email"
                    readOnly
                    value={email}
                    aria-label="Account email"
                    className="bg-white/10 border-white/15 text-white placeholder:text-slate-400 focus-visible:ring-amber-400/40"
                  />
                  <Button
                    disabled={isLoading || loadingUser}
                    onClick={handleSubscribe}
                    className={`shrink-0 cursor-pointer ${
                      subscribed
                        ? "bg-white/15 hover:bg-white/25 text-white"
                        : "bg-brand-amber hover:bg-brand-amber-hover text-white"
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : subscribed ? (
                      "Unsubscribe"
                    ) : (
                      "Subscribe"
                    )}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-300">
                    Sign in to manage your curated weekly newsletter preferences.
                  </p>
                  <Button
                    size="sm"
                    asChild
                    className="bg-brand-amber hover:bg-brand-amber-hover text-white shrink-0"
                  >
                    <Link to="/login">
                      Sign In
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Catalog
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "All Books", to: "/shop" },
                { label: "Authors", to: "/authors" },
                { label: "New Arrivals", to: "/shop?sort=publishedDate_desc" },
                { label: "Featured Picks", to: "/shop?isFeatured=true" },
                { label: "Bestsellers", to: "/shop?sort=popular" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "My Orders", to: "/orders" },
                { label: "Shopping Cart", to: "/cart" },
                { label: "Contact Us", to: "/contact" },
                { label: "Sign In", to: "/login" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Support
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="tel:+919876543210"
                  className="flex items-start gap-2.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>
                    +91 98765 43210
                    <span className="block text-xs text-slate-400">Mon–Fri, 9AM–6PM IST</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@bookstore.in"
                  className="flex items-start gap-2.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>
                    support@bookstore.in
                    <span className="block text-xs text-slate-400">Avg. response under 24h</span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <span>New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Strip */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Book Store. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              Stripe SSL Encrypted Payments
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
