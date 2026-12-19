import type { Book } from "@/types/book";

export const RECENTLY_VIEWED_KEY = "bookstore_recently_viewed";
const MAX_RECENTLY_VIEWED = 10;
const EVENT_NAME = "recentlyViewedUpdated";

export const getRecentlyViewed = (): Book[] => {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (book: Book): Book[] => {
  try {
    const existing = getRecentlyViewed();
    const filtered = existing.filter((item) => item._id !== book._id);
    const updated = [book, ...filtered].slice(0, MAX_RECENTLY_VIEWED);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(EVENT_NAME));
    return updated;
  } catch {
    return [];
  }
};

export const clearRecentlyViewed = (): void => {
  try {
    localStorage.removeItem(RECENTLY_VIEWED_KEY);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore storage errors
  }
};

export const subscribeRecentlyViewed = (cb: () => void): (() => void) => {
  const onStorage = (e: StorageEvent) => {
    if (e.key === RECENTLY_VIEWED_KEY) cb();
  };
  window.addEventListener(EVENT_NAME, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, cb);
    window.removeEventListener("storage", onStorage);
  };
};
