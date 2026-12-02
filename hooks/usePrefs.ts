"use client";

import { useCallback, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { readUserPrefs, type UserPrefs } from "@/lib/prefs";
import { setCurrentUser, useUser } from "@/hooks/useUser";

/** Account preferences (user_metadata.prefs) with a save helper. */
export function usePrefs() {
  const { user, loading } = useUser();
  const metadata = user?.user_metadata;
  const prefs = useMemo(() => readUserPrefs(metadata), [metadata]);

  const save = useCallback(async (patch: Partial<UserPrefs>) => {
    const supabase = createClient();
    // Fresh read first, so a change made on another device is not overwritten.
    const { data } = await supabase.auth.getUser();
    const next = { ...readUserPrefs(data.user?.user_metadata), ...patch };
    const { data: saved, error } = await supabase.auth.updateUser({ data: { prefs: next } });
    if (error) throw error;
    if (saved.user) setCurrentUser(saved.user);
    return next;
  }, []);

  return { prefs, loaded: !loading, save };
}
