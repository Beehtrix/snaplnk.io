import { Suspense } from "react";
import PageLoading from "@/components/dashboard/PageLoading";
import CreateLinkForm from "@/components/dashboard/create/CreateLinkForm";

export default function NewLinkPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CreateLinkForm variant="link" />
    </Suspense>
  );
}
