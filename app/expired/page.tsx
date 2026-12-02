import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Link expired · Snaplnk", robots: { index: false } };

export default function LinkExpiredPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 py-16 text-center font-sans">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">This link has expired</h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">The owner set a time or click limit, and it has been reached.</p>
      <Link href="/" className="btn-primary mt-6 rounded-lg px-4 py-2 text-sm font-semibold text-white">
        Go to Snaplnk
      </Link>
    </main>
  );
}
