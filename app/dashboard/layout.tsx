// app/dashboard/layout.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import DashboardData from "@/components/dashboard/DashboardData";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getCurrentUser } from "@/lib/auth/session";

// The frame is static, so it shows at once. proxy.ts already turns signed-out visitors
// away; SessionGuard checks again without holding up the page. No private data is in the
// frame: the pages load it in the browser with the user's own login (and RLS).
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardData>
      <Suspense fallback={null}>
        <SessionGuard />
      </Suspense>
      <DashboardShell>{children}</DashboardShell>
    </DashboardData>
  );
}

async function SessionGuard() {
  const user = await getCurrentUser();
  // Guests (anonymous users) have a session but are NOT logged in
  if (!user || user.is_anonymous) redirect("/signup?next=/dashboard");
  return null;
}
