import { Button } from "@/components/ui/button";
import { ArrowRight, Star, Truck, RefreshCcw, ShieldCheck, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { heroBanner } from "@/assets";

const quickCollections = [
  { label: "New Arrivals", to: "/shop?sort=publishedDate_desc" },
  { label: "Featured Picks", to: "/shop?isFeatured=true" },
  { label: "Bestsellers", to: "/shop?sort=popular" },
  { label: "Under ₹500", to: "/shop?price=500" },
];

const Hero = () => {
  return (
    <section className="relative bg-brand-paper border-b border-slate-200/80 py-14 lg:py-20 overflow-hidden">
      {/* Subtle Architectural Grid Backdrop */}
      <div className="absolute inset-0 surface-grid opacity-60 pointer-events-none" />
      <div
        className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-amber-50/60 via-transparent to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6 space-y-7 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs text-xs font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-brand-amber" />
              Curated Editorial Selection · 2026 Edition
            </div>

            <div className="space-y-4">
              <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-brand-navy leading-[1.08] tracking-tight">
                Books worth keeping, delivered with care.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Explore thoughtfully selected fiction, business, self-development, and
                timeless classics. Transparent pricing, fast nationwide delivery, and
                effortless checkout.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                asChild
                className="h-12 px-6 bg-brand-navy hover:bg-brand-navy-light text-white rounded-lg font-medium shadow-sm"
              >
                <Link to="/shop">
                  Explore Catalog
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="h-12 px-6 bg-white border-slate-300 text-slate-800 hover:bg-slate-50 rounded-lg font-medium"
              >
                <Link to="/shop?sort=publishedDate_desc">New Releases</Link>
              </Button>
            </div>

            {/* Quick Collection Links */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">
                Browse:
              </span>
              {quickCollections.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-brand-navy hover:text-brand-navy transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Framed Hero Visual */}
          <div className="lg:col-span-6 animate-fade-in">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-white p-2 shadow-[0_24px_60px_-20px_rgba(11,43,75,0.22)]">
                <div className="aspect-[16/11] rounded-xl overflow-hidden">
                  <img
                    src={heroBanner}
                    alt="Curated stack of bestselling business and philosophy books"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Clean Subtle Info Card */}
              <div className="hidden sm:flex items-center gap-3.5 absolute -bottom-5 left-6 bg-white border border-slate-200/90 rounded-xl px-4 py-3 shadow-lg">
                <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums">
                    4.9 / 5 Average Rating
                  </p>
                  <p className="text-xs text-slate-500">
                    Trusted by 50,000+ readers across India
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 right-6 bg-brand-navy text-white rounded-xl px-3.5 py-2.5 shadow-lg">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-medium tabular-nums">
                  10,000+ Titles Ready to Ship
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Service Trust Strip */}
        <div className="mt-14 lg:mt-20 pt-8 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Truck,
              title: "Free Shipping",
              desc: "On all orders above ₹500",
            },
            {
              icon: RefreshCcw,
              title: "Easy 30-Day Returns",
              desc: "Hassle-free refund policy",
            },
            {
              icon: ShieldCheck,
              title: "Secure Checkout",
              desc: "Cards, UPI & COD available",
            },
            {
              icon: BookOpen,
              title: "Authentic Editions",
              desc: "100% publisher-verified copies",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-brand-navy">
                <Icon className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
