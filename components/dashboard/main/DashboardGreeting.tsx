"use client";

import { format } from "date-fns";
import { useProfileName } from "@/hooks/useDashboardData";
import { useIsClient } from "@/hooks/useIsClient";
import { useUser } from "@/hooks/useUser";
import { displayNameOf } from "@/lib/prefs";

export default function DashboardGreeting() {
  const { user } = useUser();
  const isClient = useIsClient(); // the date depends on the visitor's clock

  // Name set in Settings → Profile wins, then the users table, then the email.
  const meta = user?.user_metadata ?? {};
  const fromSettings = typeof meta.name === "string" && meta.name.trim() ? meta.name : "";
  const { data: profileName, isLoading } = useProfileName(!fromSettings);
  const ready = !!user && !isLoading;
  const full = fromSettings || profileName || displayNameOf(user);
  const name = full.trim().split(" ")[0] || "there";

  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
        Welcome back{ready ? `, ${name}` : ""}
      </h1>
      <p className="min-h-5 text-sm text-neutral-400 mt-1">{isClient ? format(new Date(), "EEEE, MMMM d, yyyy") : ""}</p>
    </div>
  );
}
