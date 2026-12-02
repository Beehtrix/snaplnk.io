// lib/utils/isPrefetch.ts
/** True when a browser or the Next.js router is loading a URL ahead of time, not visiting it. */
export function isPrefetch(request: Request): boolean {
  const h = request.headers;
  if (h.get("rsc") || h.get("next-router-prefetch") || h.get("next-router-segment-prefetch")) return true;
  if (/prefetch|prerender/i.test(`${h.get("sec-purpose") ?? ""} ${h.get("purpose") ?? ""} ${h.get("x-moz") ?? ""}`)) return true;
  return new URL(request.url).searchParams.has("_rsc");
}
