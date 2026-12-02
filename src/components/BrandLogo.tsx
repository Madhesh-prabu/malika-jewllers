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
        className="pointer-events-none absolute -inset-6 rounded-full bg-[#fff7c7]/50 blur-2xl sm:-inset-10"
      />
      {/* dotted halo */}
      <span
        aria-hidden
        className="spin-slow pointer-events-none absolute -inset-[10px] rounded-full border-[1.5px] border-dashed border-wine-soft/40 sm:-inset-[18px]"
      />
      <span className="relative block rounded-[20px] bg-[linear-gradient(135deg,#b8862b,#f2c24e_30%,#fff0b5_50%,#f2c24e_70%,#b8862b)] p-[3px] shadow-[0_22px_44px_-20px_rgba(61,13,25,0.7)] transition-transform duration-500 group-hover:scale-[1.03] sm:rounded-[26px] sm:p-[5px]">
        <span className="block rounded-[17px] bg-maroon p-[3px] sm:rounded-[22px] sm:p-[5px]">
          <Image
            src={src}
            width={width}
            height={height}
            alt={`${siteConfig.name} logo`}
            priority
            className="h-[190px] w-[190px] rounded-[14px] min-[400px]:h-[210px] min-[400px]:w-[210px] sm:h-[260px] sm:w-[260px] sm:rounded-[18px] lg:h-[320px] lg:w-[320px] lg:rounded-[20px]"
          />
        </span>
      </span>
    </Link>
  );
}
