import type { SVGProps } from "react";

/**
 * Hand-drawn line icons, 24×24, stroke-based so they share one visual weight.
 * Colour comes from `currentColor`; gold accents use the palette token.
 */
const base: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function DigiGoldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* two stacked bullion bars */}
      <path d="M2.5 20.5 4.9 15h6l2.4 5.5Z" />
      <path d="M10.7 20.5 13.1 15h6l2.4 5.5Z" />
      <path d="M6.6 14.4 9 9h6l2.4 5.4" />
      {/* spark */}
      <path
        d="M12 2.5v3.6M10.2 4.3h3.6"
        stroke="currentColor"
        strokeWidth={1.2}
      />
    </svg>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.9" />
      <circle cx="17.1" cy="6.9" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2L3.8 20.2 5 16.1a8.2 8.2 0 1 1 15.2-4.3Z" />
      <path
        d="M9.1 7.9c-.4 0-.9.4-.9 1.2 0 2.6 2.9 6.1 6.2 6.6.9.1 1.5-.5 1.6-1 .1-.3-.1-.5-.3-.6l-1.5-.7c-.2-.1-.5 0-.6.2l-.5.6c-1.1-.4-2.1-1.3-2.7-2.4l.5-.6c.2-.2.2-.4.1-.6l-.7-1.6c-.1-.3-.3-.4-.6-.4Z"
        strokeWidth={1.1}
      />
    </svg>
  );
}

export function StoreIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* awning */}
      <path d="M3.5 9 5 4.5h14L20.5 9" />
      <path d="M3.5 9a2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0 2.1 2.1 0 0 0 4.25 0" />
      {/* walls & door */}
      <path d="M5 11.2v8.3h14v-8.3" />
      <path d="M10 19.5v-4.5h4v4.5" />
      <path d="M12 15v4.5" stroke="currentColor" strokeWidth={1} />
    </svg>
  );
}

/* ── Jewellery line art (48×48) for the collections showcase ── */
const art: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function NecklaceArt(props: SVGProps<SVGSVGElement>) {
  const beads = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.94];
  // points along the necklace curve (quadratic from (6,8) via (24,40) to (42,8))
  const pt = (t: number) => [
    (1 - t) ** 2 * 6 + 2 * (1 - t) * t * 24 + t ** 2 * 42,
    (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 40 + t ** 2 * 8,
  ];
  return (
    <svg {...art} {...props}>
      <path d="M6 8Q24 40 42 8" />
      <path d="M10 8Q24 33 38 8" strokeOpacity="0.5" />
      {beads.map((t) => {
        const [x, y] = pt(t);
        return <circle key={t} cx={x} cy={y} r="1.3" fill="currentColor" fillOpacity="0.35" />;
      })}
      <path d="M24 24.5l-3.5 5 3.5 6.5 3.5-6.5Z" fill="currentColor" fillOpacity="0.2" />
      <circle cx="24" cy="39" r="1.4" />
    </svg>
  );
}

export function BanglesArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...art} {...props}>
      <circle cx="19" cy="26" r="12" />
      <circle cx="19" cy="26" r="9.5" strokeDasharray="1 2.2" />
      <circle cx="29" cy="22" r="12" />
      <circle cx="29" cy="22" r="9.5" strokeOpacity="0.5" />
    </svg>
  );
}

export function JimikkiArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...art} {...props}>
      <circle cx="24" cy="8" r="3.5" fill="currentColor" fillOpacity="0.2" />
      <path d="M24 11.5v4" />
      <path d="M13 31c0-8.5 5-14.5 11-14.5S35 22.5 35 31Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M17 24.5c2-2.6 4.4-3.6 7-3.6s5 1 7 3.6" strokeOpacity="0.55" />
      {[14, 18, 22, 26, 30, 34].map((x) => (
        <g key={x}>
          <path d={`M${x} 31v3.5`} strokeOpacity="0.7" />
          <circle cx={x} cy="36" r="1.3" fill="currentColor" fillOpacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

export function RingArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...art} {...props}>
      <circle cx="24" cy="31" r="11" />
      <circle cx="24" cy="31" r="8.5" strokeOpacity="0.5" />
      <path d="M17.5 17 24 10l6.5 7-6.5 5Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M17.5 17h13M24 10v12" strokeOpacity="0.55" />
    </svg>
  );
}

export function ChainArt(props: SVGProps<SVGSVGElement>) {
  const links = [0.12, 0.26, 0.4, 0.54, 0.68, 0.82];
  const pt = (t: number) => [
    (1 - t) ** 2 * 7 + 2 * (1 - t) * t * 24 + t ** 2 * 41,
    (1 - t) ** 2 * 7 + 2 * (1 - t) * t * 44 + t ** 2 * 7,
  ];
  return (
    <svg {...art} {...props}>
      <path d="M7 7Q24 44 41 7" strokeOpacity="0.35" />
      {links.map((t) => {
        const [x, y] = pt(t);
        return <ellipse key={t} cx={x} cy={y} rx="2.6" ry="1.6" transform={`rotate(${(t - 0.5) * 110} ${x} ${y})`} />;
      })}
    </svg>
  );
}

export function PendantArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...art} {...props}>
      <path d="M9 5Q24 22 39 5" strokeOpacity="0.5" />
      <circle cx="24" cy="15.5" r="1.8" />
      <circle cx="24" cy="29" r="11" />
      <circle cx="24" cy="29" r="8" strokeDasharray="1 2" />
      <path d="M24 23.5l-3 5.5 3 5.5 3-5.5Z" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}

export function StudArt(props: SVGProps<SVGSVGElement>) {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg {...art} {...props}>
      {[15, 33].map((cx) => (
        <g key={cx}>
          {petals.map((a) => (
            <circle key={a} cx={cx} cy={18} r="3" transform={`rotate(${a} ${cx} 24)`} />
          ))}
          <circle cx={cx} cy="24" r="2.6" fill="currentColor" fillOpacity="0.3" />
          <path d={`M${cx} 32v5`} strokeOpacity="0.5" />
          <circle cx={cx} cy="39" r="1.6" fill="currentColor" fillOpacity="0.3" />
        </g>
      ))}
    </svg>
  );
}

export function AnkletArt(props: SVGProps<SVGSVGElement>) {
  const bells = [10, 16, 22, 28, 34, 40];
  return (
    <svg {...art} {...props}>
      <ellipse cx="24" cy="20" rx="19" ry="8" />
      <ellipse cx="24" cy="20" rx="16" ry="5.5" strokeOpacity="0.4" strokeDasharray="1 2" />
      {bells.map((x, i) => {
        const y = 27.4 - Math.abs(x - 24) * 0.25 + (i % 2 ? 0.6 : 0);
        return (
          <g key={x}>
            <path d={`M${x} ${y}v2.5`} />
            <circle cx={x} cy={y + 4.4} r="1.9" fill="currentColor" fillOpacity="0.25" />
          </g>
        );
      })}
    </svg>
  );
}

export function MogappuArt(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...art} {...props}>
      <path d="M5 12Q14 18 18 18M43 12Q34 18 30 18" strokeOpacity="0.5" />
      <path d="M18 14h12v8l-6 6-6-6Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M24 16.5l-2.5 3.5 2.5 3.5 2.5-3.5Z" fill="currentColor" fillOpacity="0.3" />
      <path d="M24 28v4" />
      <path d="M17 36c2.3-3.2 4.7-4.4 7-4.4s4.7 1.2 7 4.4c-2.3 3.2-4.7 4.4-7 4.4s-4.7-1.2-7-4.4Z" />
      <circle cx="24" cy="36" r="1.6" fill="currentColor" fillOpacity="0.35" />
    </svg>
  );
}
