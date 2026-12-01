/** Line-drawn lotus — the site's traditional motif. */
export function Lotus({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 32" aria-hidden className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="var(--color-gold)" strokeWidth="1.1">
        <path d="M32 26C22 27 14 24 8 17c8 0 18 3 24 9Z" fill="var(--color-gold)" fillOpacity="0.08" />
        <path d="M32 26c10 1 18-2 24-9-8 0-18 3-24 9Z" fill="var(--color-gold)" fillOpacity="0.08" />
        <path d="M32 26c-8-2-14-8-15.5-16 8 2 14 8 15.5 16Z" fill="var(--color-gold)" fillOpacity="0.12" />
        <path d="M32 26c8-2 14-8 15.5-16-8 2-14 8-15.5 16Z" fill="var(--color-gold)" fillOpacity="0.12" />
        <path d="M32 3c-6 7-6 16 0 23 6-7 6-16 0-23Z" fill="var(--color-gold)" fillOpacity="0.2" />
        <path d="M20 29.5h24" />
      </g>
    </svg>
  );
}

/** Gold rule · dot · lotus · dot · gold rule. */
export default function Ornament({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-2.5 ${className}`}>
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/80 sm:w-20" />
      <span className="h-1 w-1 rotate-45 bg-gold" />
      <Lotus className="h-6 w-12 sm:h-7 sm:w-14" />
      <span className="h-1 w-1 rotate-45 bg-gold" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/80 sm:w-20" />
    </div>
  );
}

/** Small gold L-brackets in each corner of a framed panel. */
export function Corners({ inset = "6px" }: { inset?: string }) {
  const base = "pointer-events-none absolute h-2.5 w-2.5 border-gold sm:h-3 sm:w-3";
  return (
    <span aria-hidden style={{ ["--i" as string]: inset }}>
      <span className={`${base} top-[var(--i)] left-[var(--i)] border-t border-l`} />
      <span className={`${base} top-[var(--i)] right-[var(--i)] border-t border-r`} />
      <span className={`${base} bottom-[var(--i)] left-[var(--i)] border-b border-l`} />
      <span className={`${base} right-[var(--i)] bottom-[var(--i)] border-r border-b`} />
    </span>
  );
}
