import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, Star, Heart, ShieldCheck } from "lucide-react";

const highlights = [
  {
    step: "01",
    icon: Search,
    title: "Faceted Catalog Search",
    description:
      "Filter by category, author, rating, price ceiling, and publication date with instant shareable URL state.",
  },
  {
    step: "02",
    icon: Star,
    title: "Verified Reader Ratings",
    description:
      "Make confident choices backed by transparent star ratings and detailed publisher metadata.",
  },
  {
    step: "03",
    icon: Heart,
    title: "Persistent Guest & User Cart",
    description:
      "Add titles anytime — your guest bag automatically merges seamlessly when you sign in.",
  },
  {
    step: "04",
    icon: ShieldCheck,
    title: "Flexible, Protected Checkout",
    description:
      "Complete purchases via Stripe (Card/UPI) or Cash on Delivery with instant confirmation.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-teal">
            Platform Experience
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy tracking-tight">
            Thoughtfully engineered from browse to delivery.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map(({ step, icon: Icon, title, description }) => (
            <div
              key={step}
              className="p-6 rounded-xl bg-brand-paper border border-slate-200/70 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-navy">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                  {step}
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Clean Editorial CTA Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-brand-navy px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div
            className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative max-w-xl space-y-2.5">
            <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
              Ready to discover your next great read?
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Browse our full catalog with free shipping on orders over ₹500 and
              secure Stripe checkout.
            </p>
          </div>
          <div className="relative flex flex-wrap gap-3 shrink-0">
            <Button
              size="lg"
              asChild
              className="bg-brand-amber hover:bg-brand-amber-hover text-white h-11 px-6 rounded-lg font-medium"
            >
              <Link to="/shop">
                Start Browsing
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="bg-transparent border-white/25 text-white hover:bg-white/10 hover:text-white h-11 px-6 rounded-lg font-medium"
            >
              <Link to="/contact">Talk to Support</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
