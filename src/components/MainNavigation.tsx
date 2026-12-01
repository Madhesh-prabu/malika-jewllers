import type { SVGProps } from "react";
import { Gem } from "lucide-react";
import NavigationRow, { type NavigationItem } from "@/components/NavigationRow";

function CollectionsIcon(props: SVGProps<SVGSVGElement>) {
  return <Gem strokeWidth={1.5} {...props} />;
}
import { DigiGoldIcon, InstagramIcon, StoreIcon, WhatsAppIcon } from "@/components/icons";
import { whatsappHref } from "@/config/site";
import type { Contact, MenuItemSettings, MenuKey } from "@/lib/store";

const buildItems = (contact: Contact): (Omit<NavigationItem, "title" | "description" | "cta"> & { key: MenuKey })[] => [
  {
    key: "digigold",
    href: "/gold-savings",
    Icon: DigiGoldIcon,
  },
  {
    key: "collections",
    href: "/collections",
    Icon: CollectionsIcon,
  },
  {
    key: "instagram",
    href: contact.instagramUrl,
    Icon: InstagramIcon,
    external: true,
  },
  {
    key: "whatsapp",
    href: whatsappHref(contact.whatsappMessage, contact.whatsappNumber),
    Icon: WhatsAppIcon,
    external: true,
  },
  {
    key: "about",
    href: "/about",
    Icon: StoreIcon,
  },
];

export default function MainNavigation({ contact, menu }: { contact: Contact; menu: MenuItemSettings[] }) {
  const base = buildItems(contact);
  const items: NavigationItem[] = menu
    .filter((m) => m.visible)
    .flatMap((m) => {
      const b = base.find((x) => x.key === m.key);
      return b ? [{ ...b, title: m.title, description: m.description, cta: m.cta }] : [];
    });
  if (items.length === 0) return null;
  return (
    <nav aria-label="Main" className="px-4 pb-14 sm:px-8 sm:pb-20">
      <ul className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
        {items.map((item, i) => (
          <li
            key={item.title}
            className={i % 2 === 0 ? "slide-in-left" : "slide-in-right"}
            style={{ animationDelay: `${260 + i * 130}ms` }}
          >
            <NavigationRow {...item} textSide={i % 2 === 0 ? "start" : "end"} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
