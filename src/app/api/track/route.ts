import { EVENT_NAMES, isBot, recordEvent, recordPageview, type EventName } from "@/lib/analytics";
import { isAdmin } from "@/lib/auth";

/** Receives page views and button clicks from the public site (see components/Analytics.tsx). */
export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  // Don't count bots or the shop's own admin.
  if (isBot(ua) || (await isAdmin())) return new Response(null, { status: 204 });

  let body: { t?: string; p?: string; r?: string; e?: string; f?: boolean };
  try {
    const text = await req.text();
    if (text.length > 2000) return new Response(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const path = typeof body.p === "string" && /^\/[\w\-/]{0,120}$/.test(body.p) ? body.p : null;

  if (body.t === "pv" && path && !path.startsWith("/admin") && !path.startsWith("/api") && !path.startsWith("/passbook")) {
    // Traffic source is counted once per visit (its first page): an external site, or "Direct".
    let referrerHost: string | null | undefined = body.f ? null : undefined;
    const ownHost = new URL(req.url).host;
    if (body.f && typeof body.r === "string" && body.r) {
      try {
        const host = new URL(body.r).hostname.replace(/^www\./, "").replace(/^(l|m|lm)\.(facebook|instagram)\.com$/, "$2.com");
        if (host && host !== ownHost.split(":")[0]) referrerHost = host;
      } catch {
        /* ignore malformed referrers */
      }
    }
    await recordPageview({ path, referrerHost, ip, ua });
  } else if (body.t === "ev" && EVENT_NAMES.includes(body.e as EventName)) {
    await recordEvent(body.e as EventName, ip, ua);
  } else {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}
