import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import AdminShell from "@/components/admin/AdminShell";

// Layer 2 of 3 (after proxy.ts): every admin page re-checks admin access on the server.
// Nothing of the admin area, not even its frame, is sent before the check has passed.
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell email={admin.email ?? ""}>{children}</AdminShell>;
}
