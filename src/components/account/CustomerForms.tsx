"use client";

import { startTransition, useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { changePin, customerLogin, type CustomerFormState } from "@/app/(site)/account/actions";
import { safeAction } from "@/lib/safe-action";

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/15";
const btnCls =
  "inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold bg-maroon px-7 py-3.5 text-[12px] font-semibold tracking-[0.18em] text-gold-bright uppercase disabled:opacity-60";

function useForm(action: (s: CustomerFormState, fd: FormData) => Promise<CustomerFormState>) {
  const [state, run, pending] = useActionState<CustomerFormState, FormData>(
    safeAction(action, { message: "Something went wrong. Please try again in a minute, or contact us on WhatsApp." }),
    undefined,
  );
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => run(fd));
  };
  return { state, pending, onSubmit };
}

function Err({ text }: { text?: string }) {
  return text ? <p className="mt-1 text-[12.5px] text-red-700">{text}</p> : null;
}

export function LoginForm() {
  const { state, pending, onSubmit } = useForm(customerLogin);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="phone" className="text-[13px] font-medium text-ink">
          Mobile number
        </label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={`${inputCls} mt-1.5`} />
        <Err text={state?.errors?.phone} />
      </div>
      <div>
        <label htmlFor="pin" className="text-[13px] font-medium text-ink">
          PIN (4 digits)
        </label>
        <input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          maxLength={6}
          required
          placeholder="••••"
          className={`${inputCls} mt-1.5 text-center text-[22px] tracking-[0.6em]`}
        />
        <p className="mt-1.5 text-[12.5px] text-ink/55">The PIN is in the WhatsApp message we sent you.</p>
        <Err text={state?.errors?.pin} />
      </div>
      {state?.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13.5px] text-red-800">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={btnCls}>
        {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
        View my savings
      </button>
    </form>
  );
}

export function ChangePinForm() {
  const { state, pending, onSubmit } = useForm(changePin);
  if (state?.ok)
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
        <CheckCircle2 aria-hidden className="h-4 w-4" /> {state.message}
      </p>
    );
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-3">
      {(
        [
          ["current", "Current PIN", "current-password"],
          ["next", "New PIN", "new-password"],
          ["confirm", "New PIN again", "new-password"],
        ] as const
      ).map(([name, label, ac]) => (
        <div key={name}>
          <label htmlFor={`pin-${name}`} className="text-[13px] font-medium text-ink">
            {label}
          </label>
          <input
            id={`pin-${name}`}
            name={name}
            type="password"
            inputMode="numeric"
            autoComplete={ac}
            maxLength={name === "current" ? 6 : 4}
            className={`${inputCls} mt-1.5 tracking-[0.4em]`}
          />
          <Err text={state?.errors?.[name]} />
        </div>
      ))}
      <div className="sm:col-span-3">
        <button type="submit" disabled={pending} className={`${btnCls} sm:w-auto`}>
          {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
          Change PIN
        </button>
      </div>
    </form>
  );
}
