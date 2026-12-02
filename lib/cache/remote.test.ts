import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({ map: new Map<string, unknown>(), mode: "ok" as "ok" | "down" | "slow" }));

vi.mock("@vercel/functions", () => ({ waitUntil: () => undefined }));
vi.mock("@/lib/redis", () => {
  async function act<T>(fn: () => T): Promise<T> {
    if (store.mode === "down") throw new Error("redis down");
    if (store.mode === "slow") await new Promise((r) => setTimeout(r, 5_000));
    return fn();
  }
  return {
    redis: {
      get: (k: string) => act(() => store.map.get(k) ?? null),
      set: (k: string, v: unknown) => act(() => void store.map.set(k, v)),
      del: (...ks: string[]) => act(() => ks.filter((k) => store.map.delete(k)).length),
    },
  };
});

import { forget, remember } from "./remote";

beforeEach(() => {
  store.map.clear();
  store.mode = "ok";
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("remember / forget", () => {
  it("loads once, then serves from cache", async () => {
    const load = vi.fn(async () => "a");
    expect(await remember("k", 60, load)).toBe("a");
    expect(await remember("k", 60, load)).toBe("a");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("loads again after forget()", async () => {
    let n = 0;
    const load = async () => ++n;
    await remember("k", 60, load);
    await forget("k");
    expect(await remember("k", 60, load)).toBe(2);
  });

  it("caches falsy values", async () => {
    const load = vi.fn(async () => 0);
    await remember("zero", 60, load);
    await remember("zero", 60, load);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("does not store refused values", async () => {
    const load = vi.fn(async () => null);
    await remember("k", 60, load, (v) => v !== null);
    await remember("k", 60, load, (v) => v !== null);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("passes errors on and stores nothing", async () => {
    const load = async () => {
      throw new Error("db");
    };
    await expect(remember("e", 60, load)).rejects.toThrow("db");
    expect(store.map.size).toBe(0);
  });

  it("falls back to the database when Redis is down", async () => {
    store.mode = "down";
    expect(await remember("k", 60, async () => "db")).toBe("db");
    await expect(forget("k")).resolves.toBeUndefined();
  });

  it("does not wait on a slow Redis", async () => {
    store.mode = "slow";
    const t = Date.now();
    expect(await remember("k", 60, async () => "db")).toBe("db");
    expect(Date.now() - t).toBeLessThan(1_500);
  });
});
