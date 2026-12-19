import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Gift } from "lucide-react";

const SplitAdBanner = () => {
  return (
    <section className="py-10 lg:py-14 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-navy to-[#14476B] text-white p-7 sm:p-9 flex flex-col justify-between min-h-[240px]">
            <img
              src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="relative z-10 space-y-2.5 max-w-md">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <BookOpen className="w-3.5 h-3.5" />
                Weekend Mystery Sale
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold leading-tight">
                Gripping thrillers you won't put down
              </h3>
              <p className="text-sm text-slate-200/90">
                Agatha Christie, Gillian Flynn, Alex Michaelides, and Nordic noir favorites — starting from ₹219.
              </p>
            </div>
            <div className="relative z-10 pt-5">
              <Button
                asChild
                className="bg-brand-amber hover:bg-brand-amber-hover text-white h-9 px-5 text-xs font-semibold"
              >
                <Link to="/shop?search=murder">
                  Shop Thrillers
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#F3EFE6] to-[#E6DEC9] text-brand-navy p-7 sm:p-9 flex flex-col justify-between min-h-[240px] border border-amber-200/50">
            <img
              src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-15"
            />
            <div className="relative z-10 space-y-2.5 max-w-md">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-amber-hover">
                <Gift className="w-3.5 h-3.5" />
                Gift a Classic
              </span>
              <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold leading-tight">
                Timeless hardcovers & collector picks
              </h3>
              <p className="text-sm text-slate-700">
                Thoughtful gift reads across philosophy, history, biography, and modern literature — carefully packed.
              </p>
            </div>
            <div className="relative z-10 pt-5">
              <Button
                asChild
                className="bg-brand-navy hover:bg-brand-navy-light text-white h-9 px-5 text-xs font-semibold"
              >
                <Link to="/shop?isFeatured=true">
                  Explore Gift Picks
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SplitAdBanner;
