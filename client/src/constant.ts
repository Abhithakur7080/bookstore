// Uses VITE_API_URL when deployed with a separate backend origin.
// Defaults to "/api", which is proxied to localhost:5000 in Vite dev
// and served directly by Express in production.
const rawApiUrl = (import.meta.env.VITE_API_URL || "/api").trim();

export const baseUrl = rawApiUrl.replace(/\/+$/, "");
