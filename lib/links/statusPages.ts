import { NextResponse } from "next/server";

export type LinkStatusKind = "not_found" | "expired";

const COPY: Record<
  LinkStatusKind,
  { status: 404 | 410; code: string; title: string; body: string; cta: string }
> = {
  not_found: {
    status: 404,
    code: "404",
    title: "Link not found",
    body: "This short link doesn't exist, was deleted, or the code was mistyped.",
    cta: "Create a short link",
  },
  expired: {
    status: 410,
    code: "410",
    title: "Link expired",
    body: "This short link has expired or reached its click limit, so it no longer opens.",
    cta: "Create a new link",
  },
};

/** Friendly HTML body for unknown (404) and expired/over-limit (410) short links. */
export function linkStatusHtml(kind: LinkStatusKind): string {
  const { code, title, body, cta } = COPY[kind];
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — Snaplnk</title>
  <style>
    :root { color-scheme: light dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      text-align: center;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
      background: #fafafa;
      color: #171717;
    }
    @media (prefers-color-scheme: dark) {
      body { background: #0a0a0a; color: #f5f5f5; }
      p.muted { color: #a3a3a3 !important; }
      a.secondary {
        background: #171717 !important;
        border-color: #404040 !important;
        color: #e5e5e5 !important;
      }
    }
    .code { margin: 0; font-size: 0.875rem; font-weight: 600; color: #f2541b; }
    h1 { margin: 0.5rem 0 0; font-size: 1.5rem; letter-spacing: -0.025em; }
    p.muted { margin: 0.5rem 0 0; max-width: 22rem; font-size: 0.875rem; color: #737373; line-height: 1.45; }
    .actions { margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; }
    a {
      display: inline-block;
      border-radius: 0.5rem;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
    }
    a.primary { background: #f2541b; color: #fff; }
    a.secondary { background: #fff; border: 1px solid #e5e5e5; color: #404040; }
  </style>
</head>
<body>
  <p class="code">${code}</p>
  <h1>${title}</h1>
  <p class="muted">${body}</p>
  <div class="actions">
    <a class="primary" href="/">${cta}</a>
    <a class="secondary" href="/">Go home</a>
  </div>
</body>
</html>`;
}

/** HTTP response for a short-link status page (no redirect — avoids rematching `[shortCode]`). */
export function linkStatusResponse(kind: LinkStatusKind): NextResponse {
  const { status } = COPY[kind];
  return new NextResponse(linkStatusHtml(kind), {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
