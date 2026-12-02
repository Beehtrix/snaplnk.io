import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import BioPagesView from "@/components/dashboard/bio/BioPagesView";

export default function BioPagesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <BioPagesView />
    </Suspense>
  );
}
