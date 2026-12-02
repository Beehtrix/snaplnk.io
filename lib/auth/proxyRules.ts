// lib/auth/proxyRules.ts
// Which paths need the visitor's session in proxy.ts (pure, unit-tested).
// Public pages (landing, pricing, bio pages, short links) skip the session work, so a
// short-link redirect never waits on auth.

const SESSION_PREFIXES = ["/dashboard", "/admin", "/api", "/auth", "/login", "/signup", "/templates"];

export function needsSession(pathname: string): boolean {
  return SESSION_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
