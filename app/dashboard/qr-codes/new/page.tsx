import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import CreateLinkForm from "@/components/dashboard/create/CreateLinkForm";

export default function NewQrCodePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CreateLinkForm variant="qr" />
    </Suspense>
  );
}
