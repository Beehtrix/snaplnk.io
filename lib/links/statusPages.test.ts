import { describe, expect, it } from "vitest";
import { GET as getExpired } from "@/app/link-expired/route";
import { GET as getNotFound } from "@/app/link-not-found/route";
import { linkStatusHtml, linkStatusResponse } from "./statusPages";

describe("linkStatusResponse", () => {
  it("serves a 404 HTML page for missing links", async () => {
    const res = linkStatusResponse("not_found");
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toMatch(/text\/html/);
    expect(await res.text()).toContain("Link not found");
  });

  it("serves a 410 HTML page for expired links", async () => {
    const res = linkStatusResponse("expired");
    expect(res.status).toBe(410);
    expect(await res.text()).toContain("Link expired");
  });

  it("renders self-contained HTML without redirect targets", () => {
    const html = linkStatusHtml("not_found");
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).not.toContain("/not-found");
    expect(html).not.toContain("/expired");
  });
});

describe("dedicated status routes", () => {
  it("GET /link-not-found returns 404", async () => {
    const res = getNotFound();
    expect(res.status).toBe(404);
  });

  it("GET /link-expired returns 410", async () => {
    const res = getExpired();
    expect(res.status).toBe(410);
  });
});
