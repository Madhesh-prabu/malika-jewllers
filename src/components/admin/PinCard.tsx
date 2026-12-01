"use client";

import { startTransition, useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { removeCustomerLogin, setCustomerPin, type PinState } from "@/app/admin/savings-actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { WhatsAppIcon } from "@/components/icons";
import { siteConfig, whatsappHref } from "@/config/site";
import { SAVE_FAILED, safeAction } from "@/lib/safe-action";
import { welcomeMessage } from "@/lib/savings-calc";

type Props = {
  memberId: string;
  name: string;
  phone: string;
  loginUrl: string;
  passbookUrl: string;
  planName: string;
  hasLogin: boolean;
  lastLoginAt?: string;
  lockedUntil?: string;
  /** Demo member: hide the WhatsApp button. */
  demo?: boolean;
};

export default function PinCard({
  memberId,
  name,
  phone,
  loginUrl,
  passbookUrl,
  planName,
  hasLogin,
  lastLoginAt,
  lockedUntil,
  demo,
}: Props) {
  const [state, action, pending] = useActionState<PinState, FormData>(safeAction(setCustomerPin, { message: SAVE_FAILED }), undefined);
  const first = name.split(" ")[0];

  return (
    <section className="rounded-2xl border border-line bg-white p-6" aria-labelledby="pin-h">
      <h2 id="pin-h" className="flex items-center gap-2 text-[16px] font-semibold text-ink">
        <KeyRound aria-hidden className="h-4 w-4 text-gold" /> Customer login
      </h2>
      <p className="mt-1 text-[13px] text-ink/60">
        The customer signs in at <span className="font-medium text-ink">{loginUrl.replace(/^https?:\/\//, "")}</span>{" "}
        with their mobile number and a 4-digit PIN.
      </p>

      <p className="mt-3 text-[13.5px]">
        {hasLogin ? (
          <>
            <span className="font-semibold text-green-700">PIN set</span>
            {lastLoginAt
              ? ` · last signed in ${new Date(lastLoginAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}`
              : " · not signed in yet"}
            {lockedUntil && lockedUntil > new Date().toISOString() && (
              <span className="block text-red-700">Locked after too many wrong PINs — creating a new PIN unlocks it.</span>
            )}
          </>
        ) : (
          <span className="text-ink/60">No PIN yet.</span>
        )}
      </p>

      {state?.pin ? (
        <div role="status" className="mt-4 rounded-xl border border-gold bg-ivory p-4">
          <p className="text-[13px] text-ink/70">New PIN — share it with {first} now. It won&apos;t be shown again.</p>
          <p className="mt-1 font-mono text-[30px] font-semibold tracking-[0.3em] text-maroon">{state.pin}</p>
          {!demo && (
          <a
            href={whatsappHref(
              welcomeMessage({ name, shopName: siteConfig.name, planName, passbookUrl, loginUrl, phone, pin: state.pin }),
              phone,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-maroon px-3 py-2 text-[13px] font-medium text-gold-bright"
          >
            <WhatsAppIcon aria-hidden className="h-4 w-4" /> Send on WhatsApp
          </a>
          )}
        </div>
      ) : (
        state?.message && <p className="mt-3 text-[13px] text-red-700">{state.message}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (hasLogin && !window.confirm("Create a new PIN? The old PIN will stop working and the customer will be signed out.")) return;
            const fd = new FormData(e.currentTarget);
            startTransition(() => action(fd));
          }}
        >
          <input type="hidden" name="memberId" value={memberId} />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-maroon px-3 py-2 text-[13px] font-medium text-maroon hover:bg-maroon hover:text-gold-bright disabled:opacity-60"
          >
            {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
            {hasLogin ? "Reset PIN" : "Create PIN"}
          </button>
        </form>
        {hasLogin && (
          <form action={removeCustomerLogin}>
            <input type="hidden" name="memberId" value={memberId} />
            <ConfirmSubmit message={`Turn off online login for ${name}?`} className="text-[12.5px] text-ink/55 hover:text-red-700">
              Turn off login
            </ConfirmSubmit>
          </form>
        )}
      </div>
    </section>
  );
}
