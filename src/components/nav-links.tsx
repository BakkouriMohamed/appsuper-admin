"use client";

import { Bell, CreditCard, LayoutDashboard, ScanLine, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Accueil", icon: LayoutDashboard, ownerOnly: false },
  { href: "/scanner", label: "Scanner", icon: ScanLine, ownerOnly: false },
  { href: "/clients", label: "Clients", icon: Users, ownerOnly: false },
  { href: "/cartes", label: "Cartes", icon: CreditCard, ownerOnly: true },
  { href: "/notifications", label: "Messages", icon: Bell, ownerOnly: true },
  { href: "/reglages", label: "Réglages", icon: Settings, ownerOnly: true },
];

export function NavLinks({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();
  return (
    <ul className="flex justify-around gap-1 md:flex-col md:justify-start">
      {LINKS.filter((link) => isOwner || !link.ownerOnly).map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href} className="flex-1 md:flex-none">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-brand-cream",
                "md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm",
                active ? "bg-brand-yellow text-foreground" : "hover:bg-white/10",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
