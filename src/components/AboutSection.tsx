import PageIntro from "@/components/PageIntro";
import { siteConfig, whatsappHref } from "@/config/site";
import type { Contact } from "@/lib/store";

/*
 * Placeholder copy — intentionally free of dates, awards or claims.
 * Replace with the brand's own story when it is supplied.
 */
const values = [
  { title: "Craft", text: "Pieces chosen with care for detail and finish." },
  { title: "Tradition", text: "Designs that honour the occasions they are made for." },
  { title: "Trust", text: "Honest guidance, every time you visit." },
];

export default function AboutSection({ contact }: { contact: Contact }) {
  return (
    <section className="px-4 pt-10 pb-16 sm:pt-14 sm:pb-24">
      <div className="mx-auto max-w-2xl">
        <PageIntro eyebrow="About Us" title="Our story and tradition.">
          <p>
            {siteConfig.name} brings together the warmth of traditional Indian
            jewellery and a quiet, modern sensibility — jewellery made to be
            worn, cherished and passed on.
          </p>
        </PageIntro>

        <dl className="mt-12 grid border-y border-line sm:grid-cols-3">
          {values.map((value, i) => (
            <div
              key={value.title}
              className="fade-up border-line px-2 py-6 text-center not-last:border-b sm:px-5 sm:py-8 sm:not-last:border-r sm:not-last:border-b-0"
              style={{ animationDelay: `${300 + i * 80}ms` }}
            >
              <dt className="font-serif text-[19px] text-maroon">{value.title}</dt>
              <dd className="mx-auto mt-2 max-w-[24ch] text-[13.5px] leading-relaxed text-balance text-ink/75">
                {value.text}
              </dd>
            </div>
          ))}
        </dl>

        <div id="visit" className="fade-up mt-12 scroll-mt-8 text-center [animation-delay:560ms]">
          {contact.address && (
            <p className="mb-5 text-[14px] leading-relaxed text-ink/80">{contact.address}</p>
          )}
          <p className="text-[13px] text-ink/70">We would be glad to hear from you.</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappHref(contact.whatsappMessage, contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-full bg-maroon px-6 text-[12px] font-medium tracking-[0.18em] text-ivory uppercase outline-none transition-colors hover:bg-maroon-deep focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
            >
              WhatsApp
            </a>
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-full border border-maroon/40 px-6 text-[12px] font-medium tracking-[0.18em] text-maroon uppercase outline-none transition-colors hover:border-maroon focus-visible:ring-1 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
