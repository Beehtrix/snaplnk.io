import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import LinkCollection from "@/components/dashboard/links/LinkCollection";

export default function QrCodesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LinkCollection variant="qr" />
    </Suspense>
  );
}
