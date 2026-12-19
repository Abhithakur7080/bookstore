import {
  ShieldCheck,
  RefreshCcw,
  Headphones,
  BookOpen,
  Sparkles,
  Award,
} from "lucide-react";

const pillars = [
  {
    icon: BookOpen,
    title: "Curated Catalog",
    description:
      "Every title is selected for quality and relevance — from enduring classics to standout new releases across 50+ genres.",
  },
  {
    icon: ShieldCheck,
    title: "Bank-Grade Security",
    description:
      "Encrypted Stripe checkout supporting cards, UPI, net banking, and Cash on Delivery with transparent order receipts.",
  },
  {
    icon: RefreshCcw,
    title: "30-Day Easy Returns",
    description:
      "Changed your mind or received a damaged copy? Initiate a straightforward return for a full refund or replacement.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description:
      "Reach real people via email or phone for order tracking, bulk institutional requests, or reading recommendations.",
  },
  {
    icon: Sparkles,
    title: "Smart Discovery",
    description:
      "Refine the catalog instantly by author, category, price range, and verified customer ratings.",
  },
  {
    icon: Award,
    title: "Authenticity Guaranteed",
    description:
      "We source directly from trusted publishers and authorized distributors so every copy meets archival print standards.",
  },
];

const stats = [
  { value: "50,000+", label: "Active Readers" },
  { value: "10,000+", label: "Curated Titles" },
  { value: "4.9 / 5", label: "Customer Rating" },
  { value: "99.4%", label: "On-Time Dispatch" },
];

const AboutSection = () => {
  return (
    <section className="py-16 lg:py-24 bg-brand-paper border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Heading */}
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-amber">
            Why Book Store
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy tracking-tight">
            Built for readers who value quality and reliability.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            A calm, dependable bookstore experience focused on genuine editions,
            honest pricing, and responsive service from browsing to doorstep.
          </p>
        </div>

        {/* 3-Column Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group p-6 rounded-xl bg-white border border-slate-200/80 transition-all duration-200 hover:border-slate-300 hover:shadow-[0_10px_28px_-14px_rgba(11,43,75,0.14)]"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-brand-navy flex items-center justify-center mb-4 group-hover:bg-brand-navy group-hover:text-white transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                {title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>

        {/* Metrics Band */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-7 text-center">
              <p className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
