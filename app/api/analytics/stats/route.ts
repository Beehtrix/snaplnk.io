// app/api/analytics/stats/route.ts
// Daily counts behind the small charts on the analytics cards. Totals come from the
// link list, which the browser already has.
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/helpers";
import { requireRealUser } from "@/lib/auth/requireUser";
import { STATS_TTL_SEC, statsKey } from "@/lib/cache/keys";
import { remember } from "@/lib/cache/remote";

const DAYS = 10;

export async function GET() {
  const auth = await requireRealUser();
  if (!auth.ok) return auth.response;
  const { user, supabase } = auth;

  try {
    const data = await remember(statsKey(user.id), STATS_TTL_SEC, async () => {
      const args = { p_owner: user.id, p_days: DAYS };
      const [links, clicks, qr, bio] = await Promise.all([
        supabase.rpc("daily_link_counts", args),
        supabase.rpc("daily_click_counts", args),
        supabase.rpc("daily_qr_counts", args),
        supabase.rpc("daily_bio_page_counts", args),
      ]);
      const error = links.error ?? clicks.error ?? qr.error;
      if (error) throw new Error(error.message);
      // The bio chart is a small extra: without it the other cards still load.
      return { links: links.data ?? [], clicks: clicks.data ?? [], qr: qr.data ?? [], bio: bio.data ?? [] };
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error("[analytics stats]", err);
    return jsonError(500, "Couldn't load your stats.");
  }
}
