import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/api/helpers";
import { requireRealUser } from "@/lib/auth/requireUser";
import { STATS_TTL_SEC, dailyClicksKey } from "@/lib/cache/keys";
import { remember } from "@/lib/cache/remote";

export async function GET(request: NextRequest) {
  const auth = await requireRealUser();
  if (!auth.ok) return auth.response;
  const { user, supabase } = auth;

  const range = request.nextUrl.searchParams.get("range");
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;

  try {
    const data = await remember(dailyClicksKey(user.id, days), STATS_TTL_SEC, async () => {
      const { data, error } = await supabase.rpc("get_daily_clicks_for_owner", { p_owner: user.id, p_days: days });
      if (error) throw new Error(error.message);
      return data ?? [];
    });
    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error("[analytics overview]", err);
    return jsonError(500, "Couldn't load your analytics.");
  }
}
