import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { claimsToUser, getSessionUser } from "./claims";
import { needsSession } from "./proxyRules";

describe("claimsToUser", () => {
  it("maps verified claims", () => {
    expect(
      claimsToUser({ sub: "u1", email: "a@b.co", is_anonymous: false, user_metadata: { name: "A" }, app_metadata: { role: "ADMIN" } })
    ).toEqual({ id: "u1", email: "a@b.co", is_anonymous: false, user_metadata: { name: "A" }, app_metadata: { role: "ADMIN" } });
  });

  it("marks guests", () => {
    expect(claimsToUser({ sub: "u1", is_anonymous: true })?.is_anonymous).toBe(true);
    expect(claimsToUser({ sub: "u1" })?.is_anonymous).toBe(false);
  });

  it("rejects missing or malformed subjects", () => {
    for (const c of [null, undefined, {}, { sub: "" }, { sub: 5 }]) expect(claimsToUser(c)).toBeNull();
  });

  it("survives malformed metadata", () => {
    expect(claimsToUser({ sub: "u1", user_metadata: "x", app_metadata: [1] })).toMatchObject({ user_metadata: {}, app_metadata: {} });
  });
});

describe("getSessionUser", () => {
  const client = (result: unknown) => ({ auth: { getClaims: vi.fn(async () => result) } }) as unknown as SupabaseClient;

  it("returns the user for a valid token", async () => {
    expect(await getSessionUser(client({ data: { claims: { sub: "u1" } }, error: null }))).toMatchObject({ id: "u1" });
  });

  it("returns null when signed out or the token is invalid", async () => {
    expect(await getSessionUser(client({ data: null, error: null }))).toBeNull();
    expect(await getSessionUser(client({ data: null, error: new Error("bad signature") }))).toBeNull();
  });
});

describe("needsSession", () => {
  it.each(["/dashboard", "/dashboard/links", "/admin", "/api/links", "/auth/callback", "/signup", "/login"])("%s → yes", (p) =>
    expect(needsSession(p)).toBe(true)
  );
  it.each(["/", "/pricing", "/abc123", "/bio/hilal", "/@hilal", "/dashboardx", "/administrator", "/apidocs"])("%s → no", (p) =>
    expect(needsSession(p)).toBe(false)
  );
});
