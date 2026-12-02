// lib/auth/session.ts
// The signed-in user for Server Components. React's cache() makes every component in
// one request share a single lookup.
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "./claims";

export const getCurrentUser = cache(async () => getSessionUser(await createClient()));
