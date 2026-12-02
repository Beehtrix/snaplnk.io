import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  link: null as null | Record<string, unknown>,
  inserts: [] as { table: string; rows: unknown }[],
  rpcs: [] as { fn: string; args: Record<string, unknown> }[],
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (table: string) => {
      if (table === "links") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: db.link }),
                }),
              }),
            }),
          }),
        };
      }
      return {
        insert: async (rows: unknown) => {
          db.inserts.push({ table, rows });
          return { error: null };
        },
      };
    },
    rpc: async (fn: string, args: Record<string, unknown>) => {
      db.rpcs.push({ fn, args });
      return { error: null };
    },
  }),
}));

vi.mock("@/lib/utils/parseClickInfo", () => ({
  parseClickInfo: () => ({
    ip_hash: "abc",
    user_agent: "test",
    referrer: null,
    country: null,
    city: null,
    device: "desktop",
    browser: "Chrome",
    os: "Linux",
    is_bot: false,
  }),
}));

import { GET } from "./route";

function req(path: string) {
  return new Request(`https://snaplnk.io${path}`) as import("next/server").NextRequest;
}

async function get(shortCode: string) {
  return GET(req(`/${shortCode}`), { params: Promise.resolve({ shortCode }) });
}

beforeEach(() => {
  db.link = null;
  db.inserts = [];
  db.rpcs = [];
});

describe("GET /[shortCode]", () => {
  it("returns 404 for an unknown code and never redirects to /not-found", async () => {
    const res = await get("no-such-code");
    expect(res.status).toBe(404);
    expect(res.headers.get("location")).toBeNull();
    const html = await res.text();
    expect(html).toContain("Link not found");
    expect(html).not.toMatch(/\/not-found/i);
  });

  it("returns 404 for reserved status aliases without hitting the database lookup result", async () => {
    db.link = {
      id: "hijack",
      original_url: "https://evil.example",
      expires_at: null,
      max_clicks: null,
      clicks_count: 0,
    };
    for (const code of ["not-found", "not_found", "expired", "link-not-found", "link-expired"]) {
      const res = await get(code);
      expect(res.status, code).toBe(404);
      expect(res.headers.get("location"), code).toBeNull();
    }
  });

  it("returns 410 for an expired link without redirecting to /expired", async () => {
    db.link = {
      id: "l1",
      original_url: "https://example.com",
      expires_at: "2000-01-01T00:00:00.000Z",
      max_clicks: null,
      clicks_count: 0,
    };
    const res = await get("oldcode");
    expect(res.status).toBe(410);
    expect(res.headers.get("location")).toBeNull();
    expect(await res.text()).toContain("Link expired");
  });

  it("returns 410 when the click limit is reached", async () => {
    db.link = {
      id: "l2",
      original_url: "https://example.com",
      expires_at: null,
      max_clicks: 10,
      clicks_count: 10,
    };
    const res = await get("capped");
    expect(res.status).toBe(410);
    expect(res.headers.get("location")).toBeNull();
  });

  it("redirects active links to the destination", async () => {
    db.link = {
      id: "l3",
      original_url: "https://example.com/hello",
      expires_at: null,
      max_clicks: null,
      clicks_count: 0,
    };
    const res = await get("okcode");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://example.com/hello");
import { NextRequest } from "next/server";

const db = vi.hoisted(() => ({
  row: null as Record<string, unknown> | null,
  error: null as null | { message: string },
  reads: 0,
  inserts: [] as unknown[],
  kv: new Map<string, unknown>(),
}));

vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@vercel/functions", () => ({ waitUntil: () => undefined, geolocation: () => ({}) }));
vi.mock("@/lib/redis", () => ({
  redis: {
    get: async (k: string) => db.kv.get(k) ?? null,
    set: async (k: string, v: unknown) => void db.kv.set(k, v),
    del: async (k: string) => db.kv.delete(k),
  },
}));
vi.mock("@/lib/supabase/public", () => {
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => {
      db.reads++;
      return { data: db.row, error: db.error };
    },
    insert: async (v: unknown) => {
      db.inserts.push(v);
      return { error: null };
    },
  };
  return { createPublicClient: () => ({ from: () => query, rpc: async () => ({ error: null }) }) };
});

import { GET } from "./route";

const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36" };
const visit = (code = "abc1234", headers: Record<string, string> = UA) =>
  GET(new NextRequest(`https://s.io/${code}`, { headers }), { params: Promise.resolve({ shortCode: code }) });
const link = (extra: object = {}) => ({ id: "l1", original_url: "https://example.com/x", expires_at: null, max_clicks: null, clicks_count: 0, ...extra });
const target = (r: Response) => r.headers.get("location");

beforeEach(() => {
  Object.assign(db, { row: link(), error: null, reads: 0, inserts: [] });
  db.kv.clear();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("short link", () => {
  it("redirects, reads the database once, and counts every visit", async () => {
    const res = await visit();
    expect([res.status, target(res), res.headers.get("cache-control")]).toEqual([302, "https://example.com/x", "private, no-store"]);
    await visit();
    expect(db.reads).toBe(1);
    expect(db.inserts).toHaveLength(2);
  });

  it("does not count a prefetch", async () => {
    expect((await visit("abc1234", { ...UA, "sec-purpose": "prefetch" })).status).toBe(302);
    expect(db.inserts).toHaveLength(0);
  });

  it("always checks click-limited links live", async () => {
    db.row = link({ max_clicks: 2, clicks_count: 1 });
    expect(target(await visit())).toBe("https://example.com/x");
    db.row = link({ max_clicks: 2, clicks_count: 2 });
    expect(target(await visit())).toBe("https://s.io/expired");
    expect(db.reads).toBe(2);
  });

  it("checks expiry on cached links too", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    db.row = link({ expires_at: new Date(Date.now() + 10_000).toISOString() });
    expect(target(await visit())).toBe("https://example.com/x");
    vi.setSystemTime(Date.now() + 20_000);
    expect(target(await visit())).toBe("https://s.io/expired");
    expect(db.reads).toBe(1);
    vi.useRealTimers();
  });

  it("does not remember missing links, so a new one works at once", async () => {
    db.row = null;
    expect(target(await visit())).toBe("https://s.io/not-found");
    db.row = link();
    expect(target(await visit())).toBe("https://example.com/x");
  });

  it("ignores junk paths without asking the database", async () => {
    expect(target(await visit("wp-login.php"))).toBe("https://s.io/not-found");
    expect(db.reads).toBe(0);
  });

  it("answers 503 when the database is down", async () => {
    db.error = { message: "down" };
    const res = await visit();
    expect([res.status, res.headers.get("retry-after")]).toEqual([503, "5"]);
});
