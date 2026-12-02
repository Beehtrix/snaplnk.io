// lib/auth/requireUser.ts
// Route-handler guard: resolves a signed-in, NON-anonymous user or returns the
// error Response to send back. Guests (Supabase anonymous sign-in) get 403.
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api/helpers";
import { getSessionUser, type SessionUser } from "./claims";

export type RequireUserResult =
  | { ok: true; user: SessionUser; supabase: SupabaseClient }
  | { ok: false; response: Response };

/**
 * `fresh: true` asks the Supabase server instead of trusting the login token, so a
 * session that was just revoked is refused at once. Use it for irreversible actions.
 */
export async function requireRealUser({ fresh = false }: { fresh?: boolean } = {}): Promise<RequireUserResult> {
  const supabase = await createClient();
  const user = await getSessionUser(supabase);

  if (!user) return { ok: false, response: jsonError(401, "Unauthorized") };
  if (user.is_anonymous) return { ok: false, response: jsonError(403, "Sign in required") };
  if (fresh) {
    const { data, error } = await supabase.auth.getUser();
    if (error || data.user?.id !== user.id) return { ok: false, response: jsonError(401, "Unauthorized") };
  }
  return { ok: true, user, supabase };
}
