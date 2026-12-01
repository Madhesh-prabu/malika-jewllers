"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { FormState } from "@/app/admin/actions";
import { SAVE_FAILED, safeAction } from "@/lib/safe-action";

const Ctx = createContext<FormState>(undefined);
const PendingCtx = createContext(false);

/** Field errors from the last submit of the surrounding AdminForm. */
export function useFieldError(name: string) {
  return useContext(Ctx)?.errors?.[name];
}

export const inputCls =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-maroon focus:ring-2 focus:ring-maroon/15 aria-[invalid=true]:border-red-600";

export function Field({
  name,
  label,
  hint,
  children,
  className = "",
}: {
  name: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const error = useFieldError(name);
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-[13px] font-medium text-ink">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-[12.5px] text-red-700">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[12px] text-ink/55">{hint}</p>
      )}
    </div>
  );
}

export function SubmitButton({ label, pendingLabel = "Saving…" }: { label: string; pendingLabel?: string }) {
  const pending = useContext(PendingCtx);
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-maroon px-6 py-3 text-[14px] font-semibold text-gold-bright shadow-sm transition-colors outline-none hover:bg-wine-soft focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:opacity-60"
    >
      {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}

export default function AdminForm({
  action,
  submitLabel,
  children,
  className = "",
  encType,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  children: React.ReactNode;
  className?: string;
  encType?: "multipart/form-data";
}) {
  const [state, formAction, pending] = useActionState(safeAction(action, { message: SAVE_FAILED }), undefined);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.message) statusRef.current?.focus();
  }, [state]);

  return (
    <Ctx.Provider value={state}>
      <PendingCtx.Provider value={pending}>
      <form
        encType={encType}
        className={className}
        noValidate
        onSubmit={(e) => {
          // Submit manually so React does not clear the fields when validation fails.
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => formAction(fd));
        }}
      >
        {children}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <SubmitButton label={submitLabel} />
          <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
            {state?.message && (
              <p
                className={`flex items-center gap-1.5 text-[14px] ${state.ok ? "text-green-700" : "text-red-700"}`}
              >
                {state.ok ? (
                  <CheckCircle2 aria-hidden className="h-4 w-4" />
                ) : (
                  <AlertCircle aria-hidden className="h-4 w-4" />
                )}
                {state.message}
              </p>
            )}
          </div>
        </div>
      </form>
      </PendingCtx.Provider>
    </Ctx.Provider>
  );
}
