import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import AnalyticsPage from "@/components/dashboard/analytics/AnalyticsPage";

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AnalyticsPage />
    </Suspense>
  );
}
