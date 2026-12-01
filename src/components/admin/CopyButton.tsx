"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          window.prompt("Copy this link:", text);
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] hover:border-maroon"
    >
      {done ? <Check aria-hidden className="h-4 w-4 text-green-700" /> : <Copy aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}
