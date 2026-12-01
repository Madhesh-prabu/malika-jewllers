"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, ExternalLink, Gem, Home, LayoutDashboard, PiggyBank, Settings, TrendingUp } from "lucide-react";

const links = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { href: "/admin/rates", label: "Daily rates", Icon: TrendingUp },
  { href: "/admin/home", label: "Home page", Icon: Home },
  { href: "/admin/products", label: "Products", Icon: Gem },
  { href: "/admin/savings", label: "Savings scheme", Icon: PiggyBank },
  { href: "/admin/digigold", label: "DigiGold provider", Icon: Coins },
  { href: "/admin/settings", label: "Contact & showroom", Icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
        {links.map(({ href, label, Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold ${
                  active ? "bg-gold-bright/15 font-semibold text-gold-bright" : "text-ivory/75 hover:bg-white/5 hover:text-ivory"
                }`}
              >
                <Icon aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-4 lg:border-t lg:border-white/10 lg:pt-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] whitespace-nowrap text-ivory/75 outline-none hover:bg-white/5 hover:text-ivory focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ExternalLink aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
            View website
          </Link>
        </li>
      </ul>
    </nav>
  );
}
