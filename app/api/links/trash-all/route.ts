// app/api/links/trash-all/route.ts
// Moves every link to the trash. Done on the server so the redirect cache can be
// cleared: the links must stop working right away.
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/helpers";
import { requireRealUser } from "@/lib/auth/requireUser";
import { forgetLinks } from "@/lib/cache/keys";

export async function POST() {
  const auth = await requireRealUser();
  if (!auth.ok) return auth.response;
  const { user, supabase } = auth;

  const { data, error } = await supabase
    .from("links")
    .update({ is_deleted: true, deleted_at: new Date().toISOString() })
    .eq("owner", user.id)
    .eq("is_deleted", false)
    .select("short_code");
  if (error) {
    console.error("[trash-all]", error.message);
    return jsonError(500, "Couldn't move your links to trash.");
  }

  await forgetLinks(user.id, data.map((row) => row.short_code as string));
  return NextResponse.json({ data: { count: data.length } });
}
