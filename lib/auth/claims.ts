// lib/auth/claims.ts
// Who is signed in, read from the login token itself (no network call).
//
// supabase.auth.getClaims() checks the token's signature against the project's public
// key, which is kept in memory. supabase.auth.getUser() asks the Supabase server on
// every call. Use getUser() only where an up-to-the-second answer matters: the admin
// area and account deletion.
import type { SupabaseClient, User } from "@supabase/supabase-js";

export type SessionUser = Pick<User, "id" | "email" | "user_metadata" | "app_metadata"> & { is_anonymous: boolean };

type Claims = Record<string, unknown> & { sub?: unknown };

const asObject = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

/** Maps verified token claims to the small user object the app needs. */
export function claimsToUser(claims: Claims | null | undefined): SessionUser | null {
  if (!claims || typeof claims.sub !== "string" || !claims.sub) return null;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" && claims.email ? claims.email : undefined,
    is_anonymous: claims.is_anonymous === true,
    user_metadata: asObject(claims.user_metadata),
    app_metadata: asObject(claims.app_metadata),
  };
}

/** The signed-in user (guests included), or null. Refreshes an expired session if needed. */
export async function getSessionUser(supabase: SupabaseClient): Promise<SessionUser | null> {
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return null;
  return claimsToUser(data.claims as Claims);
}
