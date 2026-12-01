"use client";

import Link from "next/link";

/** Shown instead of the bare "Application error" page if something fails in the admin panel. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 shadow-sm">
        <h1 className="font-serif text-[26px] text-maroon">Something went wrong</h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink/75">
          The change may not have been saved. The most common reason on the live site is that storage isn&apos;t
          connected yet: on vercel.com open your project → <strong>Storage</strong>, connect a <strong>Redis</strong>{" "}
          database and a <strong>Blob</strong> store, then <strong>Redeploy</strong>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-maroon px-5 py-2.5 text-[14px] font-semibold text-gold-bright"
          >
            Try again
          </button>
          <Link href="/admin" className="rounded-lg border border-line px-5 py-2.5 text-[14px] text-ink hover:border-maroon">
            Back to dashboard
          </Link>
        </div>
        {error.digest && <p className="mt-6 text-[12px] text-ink/45">Error reference: {error.digest}</p>}
      </div>
    </main>
  );
}
