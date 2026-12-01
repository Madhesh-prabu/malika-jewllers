/**
 * Decorative page backdrop: a faint gold lattice that fades toward the centre,
 * soft gold and wine glows, and (on laptop/desktop) slowly turning gold
 * mandala rings and temple-style borders down both sides.
 */
export default function PageBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* soft colour glows */}
      <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-gold-bright/20 blur-3xl" />
      <div className="absolute -right-40 -bottom-40 h-[560px] w-[560px] rounded-full bg-wine-soft/15 blur-3xl" />
      <div className="absolute top-1/3 -right-32 hidden h-[420px] w-[420px] rounded-full bg-gold-bright/15 blur-3xl lg:block" />

      {/* lattice, strongest at the edges */}
      <div className="lattice page-edge-mask absolute inset-0" />

      {/* laptop / desktop only: mandala rings + temple borders */}
      <div className="hidden lg:block">
        <Mandala className="spin-slow absolute top-[18%] -left-[210px] h-[460px] w-[460px]" />
        <Mandala className="spin-slow-rev absolute top-[52%] -right-[210px] h-[460px] w-[460px]" />
        <div className="temple-border absolute inset-y-0 left-5 w-7" />
        <div className="temple-border absolute inset-y-0 right-5 w-7" />
      </div>
    </div>
  );
}

function Mandala({ className = "" }: { className?: string }) {
  const petals = Array.from({ length: 24 }, (_, i) => i * 15);
  const dots = Array.from({ length: 48 }, (_, i) => i * 7.5);
  return (
    <svg viewBox="0 0 200 200" className={`text-gold ${className}`} fill="none" stroke="currentColor">
      <g opacity="0.35" strokeWidth="0.5">
        <circle cx="100" cy="100" r="98" />
        <circle cx="100" cy="100" r="92" strokeDasharray="1.5 3" />
        <circle cx="100" cy="100" r="62" />
        <circle cx="100" cy="100" r="34" />
        <circle cx="100" cy="100" r="22" strokeDasharray="1 2" />
        {petals.map((a) => (
          <path
            key={a}
            d="M100 38 C108 52 108 66 100 78 C92 66 92 52 100 38Z"
            transform={`rotate(${a} 100 100)`}
          />
        ))}
        {petals.map((a) => (
          <path key={`o${a}`} d="M100 8 L106 22 L100 34 L94 22Z" transform={`rotate(${a + 7.5} 100 100)`} />
        ))}
      </g>
      <g opacity="0.4" fill="currentColor" stroke="none">
        {dots.map((a) => (
          <circle key={a} cx="100" cy="5" r="0.9" transform={`rotate(${a} 100 100)`} />
        ))}
      </g>
    </svg>
  );
}
