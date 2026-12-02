import { describe, expect, it } from "vitest";
import { isPrefetch } from "./isPrefetch";

const req = (headers: Record<string, string> = {}, url = "https://s.io/abc1234") => new Request(url, { headers });

describe("isPrefetch", () => {
  it("is false for a real visit", () => {
    expect(isPrefetch(req({ "user-agent": "Mozilla/5.0", referer: "https://x.com" }))).toBe(false);
    expect(isPrefetch(req({}, "https://s.io/abc1234?utm_source=x"))).toBe(false);
  });

  it.each<Record<string, string>>([{ rsc: "1" }, { "next-router-prefetch": "1" }, { "sec-purpose": "prefetch;prerender" }, { purpose: "prefetch" }, { "x-moz": "prefetch" }])(
    "is true for %o",
    (h) => expect(isPrefetch(req(h))).toBe(true)
  );

  it("is true for router requests", () => expect(isPrefetch(req({}, "https://s.io/abc1234?_rsc=1"))).toBe(true));
});
