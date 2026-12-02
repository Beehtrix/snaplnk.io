import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import SettingsView from "@/components/dashboard/settings/SettingsView";

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SettingsView />
    </Suspense>
  );
}
