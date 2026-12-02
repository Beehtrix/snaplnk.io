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
  });
});
