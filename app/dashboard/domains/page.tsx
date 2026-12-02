import Link from "next/link";
import { FiGlobe, FiExternalLink } from "react-icons/fi";

export default function DomainsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">Custom Domains</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Connect your own domain for branded short links and bio pages
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
          Coming soon
        </span>
      </div>

      <div className="relative isolate overflow-hidden bg-white border border-dashed border-neutral-300 rounded-2xl p-14 text-center">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-radial"
        />
        <div className="relative w-14 h-14 rounded-2xl btn-primary flex items-center justify-center mx-auto mb-4 -rotate-3">
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-brand ring-2 ring-white" />
          <FiGlobe size={24} className="text-white" />
        </div>
        <h2 className="text-base font-semibold text-neutral-900 mb-1">
          Custom domains are coming soon
        </h2>
        <p className="text-sm text-neutral-500 mb-5 max-w-md mx-auto">
          Use your own domain, like <span className="font-mono text-neutral-700">go.yourbrand.com</span>, for short links and QR codes with automatic TLS and DNS verification.
        </p>
        <div className="flex justify-center">
          <Link
            href="https://github.com/Hilal-11/snaplnk.io/issues/31"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg btn-primary px-3.5 py-2 text-sm font-medium text-white"
          >
            Follow progress on GitHub <FiExternalLink size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
