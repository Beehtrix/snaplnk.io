import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import NewBioPage from "@/components/dashboard/bio/NewBioPage";

export default function NewBioPageRoute() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewBioPage />
    </Suspense>
  );
}
