"use client";

import Link from "next/link";

/** Friendly page if something fails while loading the website. */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-[30px] text-maroon">Sorry, something went wrong</h1>
        <p className="mt-3 text-[15px] text-ink/70">Please try again in a moment.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="rounded-full bg-maroon px-6 py-2.5 text-[13px] font-semibold text-gold-bright">
            Try again
          </button>
          <Link href="/" className="rounded-full border border-line px-6 py-2.5 text-[13px] text-ink hover:border-maroon">
            Home
          </Link>
        </div>
        {error.digest && <p className="mt-6 text-[12px] text-ink/40">Reference: {error.digest}</p>}
      </div>
    </div>
  );
}
