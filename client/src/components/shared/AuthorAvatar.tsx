import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const AVATAR_PALETTES = [
  "from-[#0B2B4B] via-[#133C64] to-[#0E7490] text-amber-50",
  "from-[#7C2D12] via-[#9A3412] to-[#D97706] text-amber-50",
  "from-[#134E4A] via-[#0F766E] to-[#0E7490] text-teal-50",
  "from-[#312E81] via-[#3730A3] to-[#4F46E5] text-indigo-50",
  "from-[#4C1D35] via-[#6B2148] to-[#9D174D] text-rose-50",
  "from-[#1E293B] via-[#334155] to-[#0B2B4B] text-slate-50",
  "from-[#14532D] via-[#166534] to-[#0F766E] text-emerald-50",
  "from-[#451A03] via-[#78350F] to-[#B45309] text-amber-50",
];

export const getAuthorInitials = (name: string): string => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0 && !p.startsWith("("));
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getPaletteClass = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
};

interface AuthorAvatarProps {
  src?: string;
  name: string;
  aspect?: "square" | "portrait" | "circle" | "auto";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  imgClassName?: string;
}

const aspectClassMap: Record<NonNullable<AuthorAvatarProps["aspect"]>, string> = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  circle: "aspect-square rounded-full",
  auto: "",
};

const initialsTextSizeMap: Record<NonNullable<AuthorAvatarProps["size"]>, string> = {
  sm: "text-sm",
  md: "text-xl",
  lg: "text-3xl",
  xl: "text-5xl",
};

export const AuthorAvatar = ({
  src,
  name,
  aspect = "portrait",
  size = "lg",
  className,
  imgClassName,
}: AuthorAvatarProps) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  const showFallback = !src?.trim() || failed;
  const initials = getAuthorInitials(name || "Author");
  const palette = getPaletteClass(name || "Author");

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-slate-100 select-none shrink-0",
        aspectClassMap[aspect],
        className
      )}
    >
      {showFallback ? (
        <div
          className={cn(
            "w-full h-full bg-gradient-to-br flex flex-col items-center justify-center relative",
            palette
          )}
          aria-label={name}
        >
          {/* Subtle editorial ring */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.16),transparent_55%)]" />
          <div className="relative flex flex-col items-center gap-1.5">
            <span
              className={cn(
                "font-serif-display font-semibold tracking-tight leading-none drop-shadow-xs",
                initialsTextSizeMap[size]
              )}
            >
              {initials}
            </span>
          </div>
        </div>
      ) : (
        <>
          {!loaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100 animate-pulse" />
          )}
          <img
            src={src}
            alt={name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const img = e.currentTarget;
              if (img.naturalWidth < 25 || img.naturalHeight < 25) {
                setFailed(true);
              } else {
                setLoaded(true);
              }
            }}
            onError={() => setFailed(true)}
            className={cn(
              "w-full h-full object-cover object-top transition-opacity duration-300",
              loaded ? "opacity-100" : "opacity-0",
              imgClassName
            )}
          />
        </>
      )}
    </div>
  );
};
