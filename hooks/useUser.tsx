"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { createUserStore } from "@/lib/auth/userStore";
import { clearDashboardCache } from "@/lib/dashboard/cache";

// One store for the whole tab: every component shares the same signed-in user instead
// of asking the Supabase server for it again.
const store = createUserStore(() => createClient().auth, clearDashboardCache);

export function useUser() {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

/** Use after a change to the user that Supabase has already confirmed. */
export const setCurrentUser = store.set;
