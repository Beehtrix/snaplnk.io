import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import LinkCollection from "@/components/dashboard/links/LinkCollection";

export default function DeletedLinksPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LinkCollection variant="link" scope="deleted" />
    </Suspense>
  );
}
