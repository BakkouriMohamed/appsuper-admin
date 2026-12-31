"use client";

import { Bell, CreditCard, House, ScanLine, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DialogClose } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const HOME = { href: "/dashboard", label: "Accueil", icon: House, ownerOnly: false };
const CLIENTS = { href: "/clients", label: "Clients", icon: Users, ownerOnly: false };
const SCANNER = { href: "/scanner", label: "Scanner", icon: ScanLine, ownerOnly: false };
const CARDS = { href: "/cartes", label: "Cartes", icon: CreditCard, ownerOnly: true };
const MESSAGES = { href: "/notifications", label: "Messages", icon: Bell, ownerOnly: true };
const SETTINGS = { href: "/reglages", label: "Réglages", icon: Settings, ownerOnly: false };
const LINKS = [HOME, CLIENTS, CARDS, MESSAGES, SETTINGS];

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

/** Liens au centre de l'en-tête, sur ordinateur. */
export function HeaderLinks({ isOwner }: { isOwner: boolean }) {
  const isActive = useIsActive();
  return (
    <ul className="flex gap-1">
      {LINKS.filter((link) => isOwner || !link.ownerOnly).map(({ href, label }) => {
        const active = isActive(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-full px-4 font-medium outline-offset-2 focus-visible:outline-3 focus-visible:outline-current",
                active ? "bg-current/12" : "hover:bg-current/8",
              )}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Le bouton plein de l'en-tête, sur ordinateur. Sur téléphone, le scanner est au milieu de la barre du bas. */
export function ScannerLink() {
  const active = useIsActive()(SCANNER.href);
  return (
    <Link
      href={SCANNER.href}
      aria-current={active ? "page" : undefined}
      className="hidden min-h-11 items-center gap-2 rounded-full bg-brand-caramel px-5 font-medium text-foreground outline-offset-2 hover:bg-[#EDAE5C] focus-visible:outline-3 focus-visible:outline-current lg:flex"
    >
      <ScanLine className="size-5" aria-hidden />
      {SCANNER.label}
    </Link>
  );
}

/** Grands liens du menu plein écran. */
export function MenuLinks({ isOwner }: { isOwner: boolean }) {
  const isActive = useIsActive();
  return (
    <ul className="grid gap-1">
      {[HOME, SCANNER, CLIENTS, CARDS, MESSAGES, SETTINGS]
        .filter((link) => isOwner || !link.ownerOnly)
        .map(({ href, label }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <DialogClose asChild>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block rounded-lg py-1 font-heading text-[2.75rem] leading-[1.15] outline-offset-2 focus-visible:outline-3 focus-visible:outline-current",
                    active && "text-brand-caramel",
                  )}
                >
                  {label}
                </Link>
              </DialogClose>
            </li>
          );
        })}
    </ul>
  );
}

/** Barre du bas, sur téléphone et tablette. */
export function BottomLinks({ isOwner }: { isOwner: boolean }) {
  const isActive = useIsActive();
  // Le scanner est toujours au milieu, sous le pouce.
  const links = isOwner ? [HOME, CLIENTS, SCANNER, CARDS, MESSAGES] : [HOME, SCANNER, CLIENTS];
  return (
    <ul className="mx-auto flex max-w-md items-end">
      {links.map((link) => {
        const { href, label, icon: Icon } = link;
        const active = isActive(href);
        const isScanner = link === SCANNER;
        return (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs outline-offset-2 focus-visible:outline-3 focus-visible:outline-brand-cream",
                isScanner
                  ? "font-medium text-brand-cream"
                  : active
                    ? "bg-brand-cream font-medium text-primary"
                    : "text-brand-cream hover:bg-white/10",
              )}
            >
              {isScanner ? (
                <span className="-mt-9 flex size-15 items-center justify-center rounded-full bg-brand-caramel text-foreground ring-6 ring-primary">
                  <Icon className="size-7" aria-hidden />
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
