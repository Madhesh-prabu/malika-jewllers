import Link from "next/link";

const tabs = [
  { key: "overview", href: "/admin/savings", label: "Members & requests" },
  { key: "plans", href: "/admin/savings/plans", label: "Plans" },
  { key: "terms", href: "/admin/savings/terms", label: "Terms" },
];

export default function SavingsTabs({ active }: { active: "overview" | "plans" | "terms" | "none" }) {
  return (
    <nav aria-label="Savings scheme" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={active === t.key ? "page" : undefined}
          className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-[14px] whitespace-nowrap ${
            active === t.key ? "border-maroon font-semibold text-maroon" : "border-transparent text-ink/60 hover:text-ink"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
