import { useState, type SyntheticEvent } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookCoverProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspect?: "portrait" | "square";
}

const COVER_PALETTES = [
  "from-[#0B2B4B] via-[#13406E] to-[#0E4A66] border-amber-400/40",
  "from-[#3B1F0A] via-[#5C2E0E] to-[#7C3F14] border-amber-300/40",
  "from-[#0F3D3E] via-[#155E63] to-[#0E7490] border-teal-200/40",
  "from-[#3F1D2E] via-[#5E2842] to-[#7A3555] border-rose-200/40",
  "from-[#1E293B] via-[#334155] to-[#0F172A] border-slate-300/30",
  "from-[#1F3A2C] via-[#27523C] to-[#1D4430] border-emerald-200/40",
];

const pickPalette = (title: string): string => {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  }
  return COVER_PALETTES[hash % COVER_PALETTES.length];
};

export const BookCover = ({
  src,
  alt,
  className,
  imgClassName,
  aspect = "portrait",
}: BookCoverProps) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const showFallback = !src || error;

  const handleLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // Open Library returns a 1x1 transparent GIF with HTTP 200 when an ISBN cover is missing.
    if (img.naturalWidth < 25 || img.naturalHeight < 25) {
      setError(true);
      setLoaded(true);
      return;
    }
    setLoaded(true);
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-brand-sand/70 flex items-center justify-center",
        aspect === "portrait" ? "aspect-[2/3]" : "aspect-square",
        className
      )}
    >
      {showFallback ? (
        <div
          className={cn(
            "relative w-full h-full flex flex-col justify-between p-4 text-left text-white bg-gradient-to-br select-none",
            pickPalette(alt)
          )}
        >
          {/* Subtle clothbound spine line */}
          <span
            className="absolute inset-y-0 left-2.5 w-px bg-white/15"
            aria-hidden="true"
          />
          <div className="pl-2 flex items-center justify-between">
            <BookOpen className="w-4 h-4 text-white/70 stroke-[1.75]" />
            <span className="text-[9px] font-semibold uppercase tracking-widest text-white/60">
              Edition
            </span>
          </div>
          <div className="pl-2 space-y-1.5">
            <div className="w-6 h-0.5 bg-amber-400/80 rounded-full" />
            <p className="font-serif-display text-sm sm:text-base font-semibold leading-snug text-white line-clamp-3">
              {alt}
            </p>
          </div>
          <div className="pl-2 border-t border-white/15 pt-2">
            <span className="text-[9px] uppercase tracking-widest text-white/55">
              Book Store
            </span>
          </div>
        </div>
      ) : (
        <>
          {!loaded && (
            <div className="absolute inset-0 animate-pulse bg-slate-200/70" />
          )}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onLoad={handleLoad}
            onError={() => setError(true)}
            className={cn(
              "w-full h-full object-cover transition-opacity duration-300",
              loaded ? "opacity-100" : "opacity-0",
              imgClassName
            )}
          />
        </>
      )}
    </div>
  );
};
