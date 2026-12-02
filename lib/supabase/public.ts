// lib/supabase/public.ts
// Cookie-free client for public data (short links, published bio pages). Acts as an
// anonymous visitor, so row-level security applies. Safe inside "use cache" because it
// never reads the request.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null = null;

export function createPublicClient(): SupabaseClient {
  cached ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cached;
}
