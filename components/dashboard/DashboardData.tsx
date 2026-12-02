"use client";

import { useEffect } from "react";
import { SWRConfig, type SWRConfiguration } from "swr";
import { useUser } from "@/hooks/useUser";

const CONFIG: SWRConfiguration = {
  // Pages opened within this time reuse the data without asking again.
  dedupingInterval: 10_000,
  // Coming back to the tab refreshes at most once a minute.
  focusThrottleInterval: 60_000,
  errorRetryCount: 2,
};

/** Cache settings for every dashboard page, plus the "signed out" redirect. */
export default function DashboardData({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const signedOut = !loading && (!user || user.is_anonymous);

  useEffect(() => {
    // Full page load, so no private data stays in memory.
    if (signedOut) window.location.replace("/signup?next=/dashboard");
  }, [signedOut]);

  return <SWRConfig value={CONFIG}>{children}</SWRConfig>;
}
