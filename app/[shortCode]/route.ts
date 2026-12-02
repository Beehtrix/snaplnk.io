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

  const { data: link } = await supabase
    .from("links")
    .select("*")
    .eq("short_code", shortCode)
    .eq("is_active", true)
    .eq("is_deleted", false)
    .maybeSingle();

  if (!link) {
    return linkStatusResponse("not_found");
  }

  if (link.expires_at && new Date(link.expires_at) < new Date()) {
    return linkStatusResponse("expired");
  }

  if (link.max_clicks && link.clicks_count >= link.max_clicks) {
    return linkStatusResponse("expired");
  }

  const response = NextResponse.redirect(link.original_url, 302);

  logClick(supabase, link.id, request).catch((err) =>
    console.error("Click logging failed:", err)
  );

  return response;
}

async function logClick(
  supabase: Awaited<ReturnType<typeof createClient>>,
  linkId: string,
  request: NextRequest
) {
  const clickInfo = parseClickInfo(request);

  await supabase.from("click_events").insert({
    link_id: linkId,
    ...clickInfo,
  });

  // only count real, non-bot visits toward the click counter
  if (!clickInfo.is_bot) {
    await supabase.rpc("increment_clicks", { p_link_id: linkId });
  }
}
