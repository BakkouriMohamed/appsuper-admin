import { LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { HeaderLinks, ScannerLink } from "@/components/nav-links";
import { SiteMenu } from "@/components/site-menu";

/** Barre arrondie qui flotte en haut de l'écran. Ses couleurs sont dans globals.css (`.site-header`). */
export function SiteHeader({ businessName, isOwner }: { businessName: string; isOwner: boolean }) {
  return (
    <header className="site-header fixed inset-x-2.5 top-2 z-40 mx-auto flex h-14.5 max-w-6xl items-center gap-3 rounded-full pr-1.5 pl-4 lg:inset-x-4 lg:h-16.5 lg:gap-5 lg:pr-2.5 lg:pl-6">
      <Link
        href="/dashboard"
        aria-label="Comptoir, retour à l'accueil"
        className="mr-auto rounded-lg outline-offset-4 focus-visible:outline-3 focus-visible:outline-current"
      >
        <Logo className="h-8 lg:h-10" />
      </Link>
      <nav aria-label="Menu principal" className="hidden lg:block">
        <HeaderLinks isOwner={isOwner} />
      </nav>
      <ScannerLink />
      <form action={logout} className="hidden lg:block">
        <button
          type="submit"
          aria-label="Se déconnecter"
          title="Se déconnecter"
          className="flex size-11 items-center justify-center rounded-full border border-current outline-offset-2 hover:bg-current/10 focus-visible:outline-3 focus-visible:outline-current"
        >
          <LogOut className="size-5" aria-hidden />
        </button>
      </form>
      <SiteMenu businessName={businessName} isOwner={isOwner} />
    </header>
  );
}
