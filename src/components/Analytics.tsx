"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function send(payload: object) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) return;
  } catch {
    /* fall through */
  }
  fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
}

function classify(href: string): string | null {
  if (href.startsWith("tel:")) return "call";
  if (/^https:\/\/wa\.me\//.test(href)) {
    return /enquire about/i.test(decodeURIComponent(href)) ? "product_enquiry" : "whatsapp_chat";
  }
  if (/instagram\.com/.test(href)) return "instagram";
  return null;
}

/** Counts page views and key button clicks. No cookies, nothing stored in the browser. */
export default function Analytics({ digiGoldUrl }: { digiGoldUrl?: string }) {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    // Only the first page of a visit can have come from another site.
    send({ t: "pv", p: pathname, f: first.current, r: first.current ? document.referrer : "" });
    first.current = false;
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const name = digiGoldUrl && href === digiGoldUrl ? "digigold" : classify(href);
      if (name) send({ t: "ev", e: name });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [digiGoldUrl]);

  return null;
}
