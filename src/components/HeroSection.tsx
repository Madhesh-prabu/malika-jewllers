import { tamil } from "@/app/fonts";
import { Lotus } from "@/components/Ornament";
import type { HomeSettings } from "@/lib/store";

export default function HeroSection({ hero }: { hero: HomeSettings["hero"] }) {
  return (
    <section className="px-4 pt-10 pb-10 text-center sm:pt-14 sm:pb-12">
      <p className="fade-up flex items-center justify-center gap-2.5 text-ink/55">
        <span className={`${tamil.className} text-[13px] font-medium text-gold sm:text-[14px]`}>{hero.greetingTamil}</span>
        <span aria-hidden className="h-px w-5 bg-gold/60" />
        <span className="text-[10px] tracking-[0.36em] uppercase sm:text-[10.5px]">{hero.greeting}</span>
      </p>
      <h1 className="fade-up mt-5 font-serif text-[clamp(22px,7vw,32px)] leading-[1.15] font-normal text-balance text-maroon [animation-delay:80ms] sm:text-[48px]">
        {hero.headlineStart} <em className="text-wine-soft">{hero.headlineEmphasis}</em> {hero.headlineEnd}
      </h1>
      <p className="fade-up mx-auto mt-4 max-w-sm text-[14px] leading-relaxed text-ink/70 [animation-delay:160ms] sm:text-[15.5px]">
        {hero.tagline}
      </p>
      <Lotus className="fade-up mx-auto mt-7 h-6 w-12 [animation-delay:220ms] sm:h-7 sm:w-14" />
    </section>
  );
}
