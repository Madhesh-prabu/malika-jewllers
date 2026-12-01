"use client";

import { useFormStatus } from "react-dom";

/** A submit button that asks for confirmation before sending its form. */
export default function ConfirmSubmit({
  message,
  children,
  className = "",
  ariaLabel,
}: {
  message: string;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className={`disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}
