import { Spinner } from "@/components/ui/spinner";

/** Shown for a moment while a dashboard page starts. */
export default function PageLoading() {
  return (
    <div className="flex items-center justify-center py-24" role="status" aria-label="Loading">
      <Spinner className="size-5 text-neutral-400" />
    </div>
  );
}
