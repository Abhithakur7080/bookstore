import React, { useState } from "react";
import { Home, ArrowLeft, Search, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper surface-grid flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-12 text-center shadow-[0_20px_50px_-24px_rgba(11,43,75,0.16)] space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 text-brand-navy mx-auto">
          <BookOpen className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-amber">
            Error 404
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-brand-navy">
            Chapter not found
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Search
            our catalog below to find your next read.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            placeholder="Search books and press Enter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            className="pl-9 h-10 bg-slate-50 border-slate-200 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-xs">
          {[
            { label: "All Books", to: "/shop" },
            { label: "New Arrivals", to: "/shop?sort=publishedDate_desc" },
            { label: "Featured", to: "/shop?isFeatured=true" },
            { label: "Bestsellers", to: "/shop?sort=popular" },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>
          <Button
            asChild
            className="flex-1 bg-brand-navy hover:bg-brand-navy-light text-white"
          >
            <Link to="/">
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
