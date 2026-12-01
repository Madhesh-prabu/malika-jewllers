import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { ArrowRight } from "lucide-react";

export type NavigationItem = {
  title: string;
  description: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  external?: boolean;
  cta: string;
};

type Props = NavigationItem & {
  /** "start" = text left / icon right; "end" = icon left / text right */
  textSide: "start" | "end";
};

/**
 * A menu card in the same wine-and-gold language as the rate boards:
 * velvet wine surface, double gold frame, gold-foil title and a gold medallion.
 */
export default function NavigationRow({
  title,
  description,
  href,
  Icon,
  external,
  cta,
  textSide,
}: Props) {
  const iconFirst = textSide === "end";

  const content = (
    <>
      <span aria-hidden className="lattice-dark pointer-events-none absolute inset-0" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[4px] rounded-[20px] border border-gold/25 sm:inset-[6px] sm:rounded-[26px]"
      />
      {/* gold glow behind the medallion */}
      <span
        aria-hidden
        className={`pointer-events-none absolute top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-gold-bright/25 opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100 ${
          iconFirst ? "-left-14" : "-right-14"
        }`}
      />
      {/* shine sweep */}
      <span
        aria-hidden
        className="menu-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      <span
        className={`relative flex min-w-0 flex-1 flex-col ${
          iconFirst ? "items-end text-right" : "items-start text-left"
        }`}
      >
        <span className="foil-gold font-serif text-[23px] leading-tight sm:text-[34px]">{title}</span>
        <span className="mt-1 text-[12.5px] leading-relaxed text-ivory/75 sm:mt-1.5 sm:text-[15px]">
          {description}
        </span>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold-bright px-3.5 py-1.5 text-[10px] font-bold tracking-[0.18em] text-maroon uppercase transition-colors duration-300 group-hover:bg-ivory sm:mt-4 sm:px-5 sm:py-2 sm:text-[11px]">
          {cta}
          <ArrowRight
            aria-hidden
            strokeWidth={2.25}
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          />
        </span>
      </span>

      {/* gold medallion */}
      <span
        className={`relative flex h-[70px] w-[70px] shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff0b5,#f2c24e_45%,#b8862b)] text-maroon shadow-[0_10px_26px_-8px_rgba(0,0,0,0.6)] ring-1 ring-gold-bright/60 ring-offset-[4px] ring-offset-maroon transition-transform duration-500 ease-out group-hover:scale-105 group-hover:rotate-[-6deg] sm:h-[100px] sm:w-[100px] sm:ring-offset-[6px] ${
          iconFirst ? "order-first" : ""
        }`}
      >
        <Icon className="h-8 w-8 sm:h-11 sm:w-11" />
      </span>
    </>
  );

  const className =
    "group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-gold bg-[radial-gradient(ellipse_at_30%_0%,#6e1729_0%,#3d0d19_75%)] px-5 py-5 shadow-[0_20px_44px_-22px_rgba(61,13,25,0.8)] outline-none transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_28px_54px_-22px_rgba(61,13,25,0.9)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:gap-8 sm:rounded-[32px] sm:px-10 sm:py-8";

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${title} — ${description} (opens in a new tab)`}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} aria-label={`${title} — ${description}`} className={className}>
      {content}
    </Link>
  );
}
