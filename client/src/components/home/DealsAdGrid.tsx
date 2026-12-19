import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Tag } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

const dealCards = [
  {
    badge: "BUDGET PICKS",
    title: "Pocket Reads Under ₹399",
    subtitle: "Timeless classics, Stoic guides, and page-turners priced for everyday reading.",
    to: "/shop?price=400&sort=price_asc",
    image: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=800&q=80",
    accent: "from-amber-600/90 to-orange-700/80",
  },
  {
    badge: "TOP RATED",
    title: "Reader Favorites 4★+",
    subtitle: "Highest-rated titles trusted by thousands of verified book lovers.",
    to: "/shop?rating=4&sort=rating_desc",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
    accent: "from-brand-navy/90 to-sky-900/85",
  },
  {
    badge: "TECH & CAREER",
    title: "Software & System Design",
    subtitle: "Essential handbooks from O'Reilly, Addison-Wesley, and MIT Press.",
    to: "/shop?search=design",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80",
    accent: "from-indigo-950/90 to-slate-900/85",
  },
  {
    badge: "NEW EDITIONS",
    title: "Fresh Arrivals This Week",
    subtitle: "Discover the latest releases across fiction, history, and science.",
    to: "/shop?sort=publishedDate_desc",
    image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80",
    accent: "from-teal-900/90 to-emerald-900/80",
  },
];

const coupons = [
  { code: "READ10", offer: "10% off your order", desc: "Min. order ₹699 (up to ₹400)" },
  { code: "FREESHIP", offer: "Free standard delivery", desc: "Waives ₹49 shipping fee" },
  { code: "TECH15", offer: "15% off catalog picks", desc: "Min. order ₹299 (up to ₹500)" },
  { code: "WELCOME50", offer: "Flat ₹50 off", desc: "Min. order ₹199" },
];

const DealsAdGrid = () => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      try {
        localStorage.setItem("activeCouponCode", code);
      } catch {
        // ignore storage errors
      }
      setCopiedCode(code);
      toast.success(`Code ${code} copied — ready to apply in Cart & Checkout`);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      toast.error("Could not copy code");
    }
  };

  return (
    <section className="py-10 lg:py-14 bg-brand-paper border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-amber">
              Featured Offers & Categories
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy mt-1">
              Curated Deals for Every Reader
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold text-brand-navy hover:text-brand-amber inline-flex items-center gap-1 transition-colors"
          >
            View all offers
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4-Card Visual Advertisement Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {dealCards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group relative overflow-hidden rounded-2xl min-h-[220px] flex flex-col justify-end p-5 text-white border border-slate-200/40 shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-t ${card.accent} opacity-90`}
                aria-hidden="true"
              />
              <div className="relative z-10 space-y-1.5">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-amber-200">
                  {card.badge}
                </span>
                <h3 className="font-serif-display text-xl font-semibold leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs text-white/85 line-clamp-2 leading-relaxed">
                  {card.subtitle}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-white pt-1.5 group-hover:translate-x-0.5 transition-transform">
                  Shop now
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Coupon & Promo Strip */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {coupons.map((c) => {
              const copied = copiedCode === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleCopy(c.code)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-dashed border-slate-300 hover:border-brand-navy text-left transition-colors cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-brand-amber shrink-0" />
                      <span className="font-mono text-xs font-bold text-brand-navy">
                        {c.code}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 mt-1 truncate">
                      {c.offer}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{c.desc}</p>
                  </div>
                  <span className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-brand-navy group-hover:text-white flex items-center justify-center text-slate-500 shrink-0 transition-colors">
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500 group-hover:text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 text-right">
            * Free shipping over ₹500 applies automatically. Click any code above to copy and apply it in Cart or Checkout.
          </p>
        </div>
      </div>
    </section>
  );
};

export default DealsAdGrid;
