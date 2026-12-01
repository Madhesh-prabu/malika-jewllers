import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

/** The official logo in a double gold frame with a slowly turning gold dotted halo. */
export default function BrandLogo({ className = "" }: { className?: string }) {
  const { src, width, height } = siteConfig.logo;
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} — home`}
      className={`group relative block rounded-[22px] outline-none focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory ${className}`}
    >
      {/* soft gold glow */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-4 rounded-full bg-gold-bright/30 blur-2xl sm:-inset-8"
      />
      {/* dotted halo */}
      <span
        aria-hidden
        className="spin-slow pointer-events-none absolute -inset-[7px] rounded-full border border-dashed border-gold/70 sm:-inset-[14px]"
      />
      <span className="relative block rounded-[20px] bg-[linear-gradient(135deg,#b8862b,#f2c24e_30%,#fff0b5_50%,#f2c24e_70%,#b8862b)] p-[3px] shadow-[0_22px_44px_-20px_rgba(61,13,25,0.7)] transition-transform duration-500 group-hover:scale-[1.03] sm:rounded-[26px] sm:p-[5px]">
        <span className="block rounded-[17px] bg-maroon p-[3px] sm:rounded-[22px] sm:p-[5px]">
          <Image
            src={src}
            width={width}
            height={height}
            alt={`${siteConfig.name} logo`}
            priority
            className="h-[96px] w-[96px] rounded-[14px] min-[400px]:h-[112px] min-[400px]:w-[112px] sm:h-[200px] sm:w-[200px] sm:rounded-[18px]"
          />
        </span>
      </span>
    </Link>
  );
}
