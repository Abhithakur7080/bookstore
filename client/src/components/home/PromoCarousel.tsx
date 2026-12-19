import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Truck, Cpu, TrendingUp } from "lucide-react";

interface AdSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  offer: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  bgClass: string;
  accentClass: string;
  icon: typeof Sparkles;
}

const SLIDES: AdSlide[] = [
  {
    id: "reading-fest",
    eyebrow: "Grand Reading Fest",
    title: "Up to 35% off bestselling titles",
    subtitle: "Stock up on Atomic Habits, Zero to One, Dune, and 100+ reader favorites — curated editions ready to ship.",
    offer: "LIMITED TIME OFFER",
    ctaLabel: "Shop Festival Deals",
    ctaTo: "/shop?isFeatured=true",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    bgClass: "from-brand-navy via-[#103860] to-[#0E4A66]",
    accentClass: "text-amber-300",
    icon: Sparkles,
  },
  {
    id: "tech-hub",
    eyebrow: "Engineering & Tech Hub",
    title: "Level up with classic engineering reads",
    subtitle: "Designing Data-Intensive Applications, Clean Code, System Design Interview, and more technical essentials.",
    offer: "TOP RATED 4.7★+",
    ctaLabel: "Explore Tech Books",
    ctaTo: "/shop?search=clean",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    bgClass: "from-slate-950 via-slate-900 to-indigo-950",
    accentClass: "text-cyan-300",
    icon: Cpu,
  },
  {
    id: "wealth-habits",
    eyebrow: "Finance & Self-Growth",
    title: "Build habits & wealth that compound",
    subtitle: "The Psychology of Money, The Intelligent Investor, Deep Work, and timeless guides from world-class thinkers.",
    offer: "BESTSELLER PICKS",
    ctaLabel: "Browse Collection",
    ctaTo: "/shop?sort=popular",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    bgClass: "from-emerald-950 via-[#0A3A3A] to-brand-navy",
    accentClass: "text-emerald-300",
    icon: TrendingUp,
  },
  {
    id: "free-shipping",
    eyebrow: "Fast Pan-India Dispatch",
    title: "Free delivery on every order over ₹500",
    subtitle: "Protective archival packaging, easy 30-day returns, and secure Stripe or Cash on Delivery checkout.",
    offer: "FREE SHIPPING ₹500+",
    ctaLabel: "Start Shopping",
    ctaTo: "/shop",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    bgClass: "from-[#3B1F0A] via-[#5C2E0E] to-brand-navy",
    accentClass: "text-amber-300",
    icon: Truck,
  },
];

const PromoCarousel = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () => setActive((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setActive((i) => (i + 1) % SLIDES.length);

  const slide = SLIDES[active];
  const Icon = slide.icon;

  return (
    <section
      aria-label="Featured promotions"
      className="bg-brand-paper py-5 sm:py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${slide.bgClass} text-white shadow-[0_20px_50px_-24px_rgba(11,43,75,0.4)] transition-colors duration-500`}
        >
          {/* Background Photo */}
          <img
            src={slide.image}
            alt=""
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-full md:w-3/5 h-full object-cover opacity-25 md:opacity-45 transition-opacity duration-500"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-transparent"
            aria-hidden="true"
          />

          {/* Slide Content */}
          <div className="relative z-10 px-6 py-10 sm:px-12 sm:py-14 lg:py-16 min-h-[290px] sm:min-h-[340px] flex flex-col justify-center max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-white">
                <Icon className={`w-3.5 h-3.5 ${slide.accentClass}`} />
                {slide.eyebrow}
              </span>
              <span className={`text-[11px] font-bold tracking-widest uppercase ${slide.accentClass}`}>
                {slide.offer}
              </span>
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] text-white">
              {slide.title}
            </h2>

            <p className="text-sm sm:text-base text-slate-200/95 leading-relaxed max-w-xl">
              {slide.subtitle}
            </p>

            <div className="pt-2">
              <Button
                size="lg"
                asChild
                className="bg-brand-amber hover:bg-brand-amber-hover text-white h-11 px-6 rounded-lg font-medium shadow-sm"
              >
                <Link to={slide.ctaTo}>
                  {slide.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Controls */}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous banner"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-xs border border-white/20 items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next banner"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-xs border border-white/20 items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dot Indicators */}
          <div className="relative z-20 flex items-center justify-center gap-2 pb-4 sm:absolute sm:bottom-5 sm:right-6 sm:pb-0">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show banner ${idx + 1}: ${s.eyebrow}`}
                aria-current={idx === active}
                onClick={() => setActive(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === active ? "w-7 bg-amber-400" : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoCarousel;
