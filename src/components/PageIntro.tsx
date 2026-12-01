import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Ornament from "@/components/Ornament";

export default function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="text-center">
      <Link
        href="/"
        className="fade-up inline-flex items-center gap-1 text-[11px] tracking-[0.2em] text-ink/65 uppercase outline-none hover:text-maroon focus-visible:text-maroon"
      >
        <ChevronLeft aria-hidden strokeWidth={1.5} className="h-3.5 w-3.5" />
        Home
      </Link>
      <p className="fade-up mt-8 text-[11px] font-medium tracking-[0.3em] text-ink/65 uppercase [animation-delay:60ms]">
        {eyebrow}
      </p>
      <h1 className="fade-up mt-3 font-serif text-[30px] leading-tight text-maroon [animation-delay:120ms] sm:text-[38px]">
        {title}
      </h1>
      <Ornament className="fade-up mt-5 [animation-delay:180ms]" />
      {children && (
        <div className="fade-up mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-ink/80 [animation-delay:240ms]">
          {children}
        </div>
      )}
    </div>
  );
}
