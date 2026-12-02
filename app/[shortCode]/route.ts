import { NextRequest, NextResponse } from "next/server";
import { isReservedAlias } from "@/lib/bio/reserved";
import { linkStatusResponse } from "@/lib/links/statusPages";
import { createClient } from "@/lib/supabase/server";
import { parseClickInfo } from "@/lib/utils/parseClickInfo";

type Params = { params: Promise<{ shortCode: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { shortCode } = await params;

  // App/status aliases must never resolve as short links (and must not redirect
  // into paths that rematch this dynamic segment — that caused infinite loops).
  if (isReservedAlias(shortCode)) {
    return linkStatusResponse("not_found");
  }

  const supabase = await createClient();
// app/[shortCode]/route.ts
// Short-link redirect: the busiest endpoint. The link is read from the shared cache
// (see lib/cache), and the click is recorded after the redirect has been sent.
import { after, NextRequest, NextResponse } from "next/server";
import { LINK_TTL_SEC, linkKey } from "@/lib/cache/keys";
import { remember } from "@/lib/cache/remote";
import { createPublicClient } from "@/lib/supabase/public";
import { isPrefetch } from "@/lib/utils/isPrefetch";
import { parseClickInfo, type ClickInfo } from "@/lib/utils/parseClickInfo";

type Params = { params: Promise<{ shortCode: string }> };

type RedirectLink = {
  id: string;
  original_url: string;
  expires_at: string | null;
  max_clicks: number | null;
  clicks_count: number;
};

// Wider than what we generate; keeps scanners ("wp-login.php", ".env") off the database.
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

async function loadLink(shortCode: string): Promise<RedirectLink | null> {
  const { data, error } = await createPublicClient()
    .from("links")
    .select("id, original_url, expires_at, max_clicks, clicks_count")
    .eq("short_code", shortCode)
    .eq("is_active", true)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw new Error(`link lookup failed: ${error.message}`);
  return data as RedirectLink | null;
}

  if (!link) {
    return linkStatusResponse("not_found");
  }

  if (link.expires_at && new Date(link.expires_at) < new Date()) {
    return linkStatusResponse("expired");
  }

  if (link.max_clicks && link.clicks_count >= link.max_clicks) {
    return linkStatusResponse("expired");
/** Click-limited links need a live count, and "not found" must not hide a new link. */
const isCacheable = (link: RedirectLink | null) => link !== null && !link.max_clicks;

export async function GET(request: NextRequest, { params }: Params) {
  const { shortCode } = await params;
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (!CODE_PATTERN.test(shortCode)) return to("/not-found");

  let link: RedirectLink | null;
  try {
    link = await remember(linkKey(shortCode), LINK_TTL_SEC, () => loadLink(shortCode), isCacheable);
  } catch (err) {
    console.error("[short link]", err);
    return new NextResponse("Temporarily unavailable. Please try again.", { status: 503, headers: { "Retry-After": "5" } });
  }

  if (!link) return to("/not-found");
  if (link.expires_at && new Date(link.expires_at) < new Date()) return to("/expired");
  if (link.max_clicks && link.clicks_count >= link.max_clicks) return to("/expired");

  // A browser warming up a link is not a visit.
  if (!isPrefetch(request)) {
    const { id } = link;
    const click = parseClickInfo(request);
    after(() => logClick(id, click).catch((err) => console.error("Click logging failed:", err)));
  }

  return NextResponse.redirect(link.original_url, { status: 302, headers: { "Cache-Control": "private, no-store" } });
}

async function logClick(linkId: string, click: ClickInfo) {
  const supabase = createPublicClient();
  const { error } = await supabase.from("click_events").insert({ link_id: linkId, ...click });
  if (error) console.error("[short link] click insert", error.message);

  // only count real, non-bot visits toward the click counter
  if (!click.is_bot) {
    const { error: rpcError } = await supabase.rpc("increment_clicks", { p_link_id: linkId });
    if (rpcError) console.error("[short link] increment", rpcError.message);
  }
}
