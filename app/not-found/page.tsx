import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Link not found · Snaplnk", robots: { index: false } };

export default function LinkNotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 py-16 text-center font-sans">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">This link doesn&apos;t exist</h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">It may have been deleted, turned off, or typed incorrectly.</p>
      <Link href="/" className="btn-primary mt-6 rounded-lg px-4 py-2 text-sm font-semibold text-white">
        Go to Snaplnk
      </Link>
    </main>
  );
}
