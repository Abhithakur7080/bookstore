import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
  Heart,
  History,
  Lightbulb,
  Percent,
  Rocket,
  Search,
  Sparkles,
  TrendingUp,
  Wallet,
  Compass,
  Award,
  FlaskConical,
  ArrowRight,
} from "lucide-react";
import { useGetCategoriesQuery } from "@/services/category.service";
import type { LucideIcon } from "lucide-react";

const iconForCategory = (name: string): { icon: LucideIcon; tone: string } => {
  const n = name.toLowerCase();
  if (n.includes("self") || n.includes("habit") || n.includes("growth"))
    return { icon: Lightbulb, tone: "bg-amber-50 text-amber-700" };
  if (n.includes("business") || n.includes("startup"))
    return { icon: Briefcase, tone: "bg-sky-50 text-sky-700" };
  if (n.includes("finance") || n.includes("money"))
    return { icon: Wallet, tone: "bg-emerald-50 text-emerald-700" };
  if (n.includes("tech") || n.includes("program") || n.includes("code"))
    return { icon: Cpu, tone: "bg-indigo-50 text-indigo-700" };
  if (n.includes("sci-fi") || n.includes("fantasy"))
    return { icon: Rocket, tone: "bg-violet-50 text-violet-700" };
  if (n.includes("history"))
    return { icon: History, tone: "bg-orange-50 text-orange-700" };
  if (n.includes("philosophy"))
    return { icon: Compass, tone: "bg-teal-50 text-teal-700" };
  if (n.includes("science") || n.includes("nature"))
    return { icon: FlaskConical, tone: "bg-cyan-50 text-cyan-700" };
  if (n.includes("mystery") || n.includes("thriller"))
    return { icon: Search, tone: "bg-rose-50 text-rose-700" };
  if (n.includes("psych"))
    return { icon: Heart, tone: "bg-pink-50 text-pink-700" };
  if (n.includes("bio") || n.includes("memoir"))
    return { icon: Award, tone: "bg-yellow-50 text-yellow-700" };
  return { icon: BookOpen, tone: "bg-slate-100 text-brand-navy" };
};

const quickTiles = [
  {
    label: "Top Deals",
    sub: "Lowest prices first",
    to: "/shop?sort=price_asc",
    icon: Percent,
    tone: "bg-brand-amber text-white",
  },
  {
    label: "Bestsellers",
    sub: "Most purchased",
    to: "/shop?sort=popular",
    icon: Flame,
    tone: "bg-brand-navy text-white",
  },
  {
    label: "New Releases",
    sub: "Just added",
    to: "/shop?sort=publishedDate_desc",
    icon: Sparkles,
    tone: "bg-teal-700 text-white",
  },
  {
    label: "Featured Picks",
    sub: "Editor curated",
    to: "/shop?isFeatured=true",
    icon: TrendingUp,
    tone: "bg-slate-800 text-white",
  },
];

const COLLAPSED_COUNT = 11;

const CategoryStrip = () => {
  const { data, isLoading } = useGetCategoriesQuery();
  const [expanded, setExpanded] = useState(false);

  const allCategories = data?.categories ?? [];
  const hasMore = allCategories.length > COLLAPSED_COUNT;
  const visibleCategories = expanded
    ? allCategories
    : allCategories.slice(0, COLLAPSED_COUNT);

  return (
    <section
      aria-label="Shop by category"
      className="bg-white border-b border-slate-200/80 pt-24 sm:pt-28 pb-6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Highlight Shortcuts — Zero-scroll 4-col bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickTiles.map(({ label, sub, to, icon: Icon, tone }) => (
            <Link
              key={label}
              to={to}
              className="group flex items-center gap-3 p-3 rounded-xl bg-brand-paper border border-slate-200/80 hover:border-brand-navy/30 hover:bg-slate-50 transition-all"
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105 ${tone}`}
              >
                <Icon className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {label}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{sub}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-navy group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
            </Link>
          ))}
        </div>

        {/* Categories Grid — Clean Multi-Row Wrap, Zero Scrollbar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Browse by Category
            </p>
            <Link
              to="/shop"
              className="text-xs font-medium text-brand-navy hover:text-brand-amber transition-colors"
            >
              All books →
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="h-11 rounded-xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {visibleCategories.map((cat) => {
                const { icon: Icon, tone } = iconForCategory(cat.name);
                return (
                  <Link
                    key={cat._id}
                    to={`/shop?category=${cat._id}`}
                    className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-brand-navy hover:bg-slate-50/80 transition-all"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tone}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-medium text-slate-800 group-hover:text-brand-navy leading-snug line-clamp-2">
                      {cat.name}
                    </span>
                  </Link>
                );
              })}

              {hasMore && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100 hover:border-brand-navy text-xs font-semibold text-brand-navy transition-colors cursor-pointer"
                >
                  {expanded ? (
                    <>
                      Show less
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      +{allCategories.length - COLLAPSED_COUNT} more
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CategoryStrip;
