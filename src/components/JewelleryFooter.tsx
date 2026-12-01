import Image from "next/image";
import Link from "next/link";
import { tamil } from "@/app/fonts";
import CurrentYear from "@/components/CurrentYear";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { siteConfig, whatsappHref } from "@/config/site";
import type { Contact } from "@/lib/store";


type FooterLink = { label: string; href: string; external?: boolean };

const collectionLinks: FooterLink[] = [
  ...siteConfig.collections.map((name) => ({
    label: name,
    href: `/collections?category=${encodeURIComponent(name)}`,
  })),
  { label: "All collections", href: "/collections" },
];

const houseLinks = (contact: Contact): FooterLink[] => [
  { label: "About us", href: "/about" },
  { label: "Gold & silver rates", href: "/#rates" },
  { label: "Gold savings scheme", href: "/gold-savings" },
  {
    label: "Book an appointment",
    href: whatsappHref(`Hello ${siteConfig.name}, I would like to book an appointment at the showroom.`, contact.whatsappNumber),
    external: true,
  },
  { label: "Contact & showroom", href: "/about#visit" },
  { label: "Customer login", href: "/account" },
];

const linkClass =
  "text-[14px] text-[#e3cdb0]/85 outline-none transition-colors hover:text-ivory focus-visible:text-ivory focus-visible:underline underline-offset-4";

function FooterAnchor({ label, href, external }: FooterLink) {
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
    </a>
  ) : (
    <Link href={href} className={linkClass}>
      {label}
    </Link>
  );
}

function Column({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="text-[11px] font-medium tracking-[0.28em] text-gold uppercase">{title}</h2>
      <ul className="mt-5 space-y-3.5">
        {links.map((l) => (
          <li key={l.label}>
            <FooterAnchor {...l} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const socialClass =
  "flex h-11 w-11 items-center justify-center border border-ivory/20 text-ivory/90 outline-none transition-colors hover:border-gold hover:text-ivory focus-visible:border-gold";

export default function JewelleryFooter({ contact }: { contact: Contact }) {
  return (
    <>
      <footer className="relative overflow-hidden bg-wine text-ivory">
        {/* Tamil wordmark watermark — மல்லிகா (Mallika) */}
        <span
          aria-hidden
          className={`${tamil.className} pointer-events-none absolute right-[-2%] bottom-[-0.34em] text-[clamp(100px,20vw,270px)] leading-none whitespace-nowrap text-ivory/[0.025] select-none`}
        >
          மல்லிகா
        </span>

        <div className="relative mx-auto max-w-6xl px-5 pt-14 pb-8 sm:px-8 sm:pt-20 lg:px-14">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.35fr_1fr_1fr_1.1fr] lg:gap-10">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-1">
              <Link href="/" className="inline-flex items-center gap-3 outline-none" aria-label={`${siteConfig.name} — home`}>
                <Image
                  src={siteConfig.logo.src}
                  width={siteConfig.logo.width}
                  height={siteConfig.logo.height}
                  alt=""
                  className="h-[52px] w-[52px] border border-gold/70"
                />
                <span className="flex flex-col">
                  <span className="font-serif text-[22px] leading-none">BM Mallika</span>
                  <span className="mt-2 text-[9.5px] font-medium tracking-[0.3em] text-gold uppercase">
                    Jewellers · {siteConfig.location}
                  </span>
                </span>
              </Link>
              <p className="mt-7 max-w-xs text-[15px] leading-relaxed text-[#e3cdb0]/80">
                Gold and silver ornaments from our showroom on Main Road, {siteConfig.location}.
              </p>
              <div className="mt-8 flex gap-2">
                <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram (opens in a new tab)" className={socialClass}>
                  <InstagramIcon className="h-[18px] w-[18px]" />
                </a>
                <a href={whatsappHref(contact.whatsappMessage, contact.whatsappNumber)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp (opens in a new tab)" className={socialClass}>
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                </a>
              </div>
            </div>

            <Column title="Collections" links={collectionLinks} />
            <Column title="The House" links={houseLinks(contact)} />

            {/* Visit */}
            <div className="col-span-2 lg:col-span-1">
              <h2 className="text-[11px] font-medium tracking-[0.28em] text-gold uppercase">Visit</h2>
              <address className="mt-5 max-w-[30ch] text-[14px] leading-relaxed text-[#e3cdb0]/85 not-italic">
                {contact.address}
              </address>
              <a
                href={`tel:+${contact.whatsappNumber}`}
                className="mt-4 inline-block text-[14px] text-ivory outline-none hover:text-gold focus-visible:text-gold"
              >
                {contact.phoneDisplay}
              </a>
              <p className="mt-3 max-w-[30ch] text-[13px] leading-relaxed text-[#e3cdb0]/55">{contact.hours}</p>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-[14px] text-ivory outline-none hover:text-gold focus-visible:text-gold"
              >
                @{contact.instagramHandle}
              </a>
            </div>
          </div>

          <div aria-hidden className="mt-16 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent sm:mt-20" />

          <div className="mt-6 flex flex-col gap-2 text-[12px] text-[#e3cdb0]/60 sm:flex-row sm:items-center sm:justify-between sm:pr-16">
            <p>
              © <CurrentYear /> {siteConfig.name}, {siteConfig.location}. All rights reserved.
            </p>
            <p>
              Rates shown are indicative only. ·{" "}
              <Link href="/admin" className="underline-offset-4 hover:text-ivory hover:underline">
                Staff login
              </Link>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp shortcut */}
      <a
        href={whatsappHref(contact.whatsappMessage, contact.whatsappNumber)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp (opens in a new tab)"
        className="fixed right-4 bottom-4 z-50 flex rounded-full h-12 w-12 items-center justify-center border border-gold/60 bg-maroon text-gold-bright shadow-[0_6px_20px_-8px_rgba(61,13,25,0.6)] outline-none transition-colors hover:bg-wine-soft focus-visible:ring-1 focus-visible:ring-gold sm:right-6 sm:bottom-6 sm:h-[52px] sm:w-[52px]"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </>
  );
}
