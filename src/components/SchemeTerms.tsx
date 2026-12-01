import { parseTerms } from "@/lib/scheme-terms";

/** Renders the simple Scheme Terms format ("## " headings, "- " bullets). */
export default function SchemeTerms({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-ink/80">
      {parseTerms(text).map((b, i) =>
        b.kind === "h" ? (
          <h2 key={i} className="pt-4 font-serif text-[22px] text-maroon first:pt-0">
            {b.text}
          </h2>
        ) : b.kind === "ul" ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-gold">
            {b.items.map((it, j) => (
              <li key={j}>{it}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}
