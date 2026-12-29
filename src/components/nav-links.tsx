"use client";

import { Bell, CreditCard, House, ScanLine, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const SCANNER = { href: "/scanner", label: "Scanner", icon: ScanLine, ownerOnly: false };
const SETTINGS = { href: "/reglages", label: "Réglages", icon: Settings, ownerOnly: false };
const LINKS = [
  { href: "/dashboard", label: "Accueil", icon: House, ownerOnly: false },
  { href: "/clients", label: "Clients", icon: Users, ownerOnly: false },
  // Au milieu de la barre sur téléphone, sous le pouce ; en haut de la colonne sur ordinateur.
  SCANNER,
  { href: "/cartes", label: "Cartes", icon: CreditCard, ownerOnly: true },
  { href: "/notifications", label: "Messages", icon: Bell, ownerOnly: true },
  SETTINGS,
];

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ isOwner }: { isOwner: boolean }) {
  const isActive = useIsActive();
  // L'équipe n'a que trois liens dans la barre du téléphone : le scanner passe quand même au milieu.
  const links = isOwner ? LINKS : [LINKS[0], SCANNER, LINKS[1], SETTINGS];
  return (
    <ul className="mx-auto flex max-w-md items-end md:max-w-none md:flex-col md:items-stretch md:gap-1">
      {links.map((link) => {
        const { href, label, icon: Icon } = link;
        const active = isActive(href);
        const isScanner = link === SCANNER;
        return (
          <li
            key={href}
            className={cn(
              "flex-1 md:flex-none",
              isScanner && "md:order-first md:mb-4",
              // Sur téléphone, les réglages sont en haut de l'écran.
              link === SETTINGS && "hidden md:block",
            )}
          >
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs outline-offset-2 focus-visible:outline-3 focus-visible:outline-brand-cream",
                "md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-base",
                isScanner
                  ? "font-medium text-brand-cream md:min-h-14 md:bg-brand-caramel md:text-foreground md:hover:bg-[#EDAE5C]"
                  : active
                    ? "bg-brand-cream font-medium text-primary"
                    : "text-brand-cream hover:bg-white/10",
              )}
            >
              {isScanner ? (
                <span className="-mt-9 flex size-15 items-center justify-center rounded-full bg-brand-caramel text-foreground ring-6 ring-primary md:mt-0 md:size-auto md:bg-transparent md:ring-0">
                  <Icon className="size-7 md:size-6" aria-hidden />
                </span>
              ) : (
                <Icon className="size-5" aria-hidden />
              )}
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Réglages en haut de l'écran, seulement sur téléphone. */
export function SettingsLink() {
  const active = useIsActive()(SETTINGS.href);
  return (
    <Link
      href={SETTINGS.href}
      aria-label={SETTINGS.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex size-11 items-center justify-center rounded-lg md:hidden",
        active ? "bg-brand-cream text-primary" : "hover:bg-white/10",
      )}
    >
      <Settings className="size-5" aria-hidden />
    </Link>
  );
}
