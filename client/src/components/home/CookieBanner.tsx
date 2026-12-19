import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Cookie, X } from "lucide-react";

const COOKIE_KEY = "cookieConsent";

const CookiesBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_KEY);
      if (!consent) {
        const timer = setTimeout(() => setShow(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors in restricted modes
    }
  }, []);

  const handleConsent = (consent: "granted" | "denied") => {
    try {
      localStorage.setItem(COOKIE_KEY, consent);
    } catch {
      // Ignore
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-white border border-slate-200 rounded-xl shadow-[0_18px_45px_-12px_rgba(11,43,75,0.22)] p-4 animate-fade-in-up"
    >
      <div className="flex items-start gap-3">
        <span className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="w-4 h-4" />
        </span>
        <div className="flex-1 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Privacy & Cookies
            </h3>
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              aria-label="Dismiss cookie notice"
              className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            We use essential cookies to keep your cart and session working smoothly,
            and optional analytics to improve the bookstore.
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <Button
              size="sm"
              onClick={() => handleConsent("granted")}
              className="bg-brand-navy hover:bg-brand-navy-light text-white h-8 px-4 text-xs cursor-pointer"
            >
              Accept All
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleConsent("denied")}
              className="h-8 px-3 text-xs border-slate-200 text-slate-700 cursor-pointer"
            >
              Essential Only
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiesBanner;
