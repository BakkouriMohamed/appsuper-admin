"use client";

import { LogOut, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { logout } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { MenuLinks } from "@/components/nav-links";
import { Dialog, DialogClose, DialogPortal, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const ROUND_BUTTON =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-current outline-offset-2 focus-visible:outline-3 focus-visible:outline-current";

/** Menu plein écran du téléphone et de la tablette. */
export function SiteMenu({ businessName, isOwner }: { businessName: string; isOwner: boolean }) {
  return (
    <Dialog>
      <DialogTrigger aria-label="Ouvrir le menu" className={`${ROUND_BUTTON} flex-col gap-1.5 lg:hidden`}>
        <span className="h-0.5 w-4.5 rounded-full bg-current" />
        <span className="h-0.5 w-4.5 rounded-full bg-current" />
      </DialogTrigger>
      <DialogPortal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col gap-7 overflow-y-auto bg-primary px-6 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-brand-cream outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <div className="-mr-2 flex h-14.5 shrink-0 items-center justify-between">
            <Logo onDark className="h-8" />
            <DialogClose aria-label="Fermer le menu" className={ROUND_BUTTON}>
              <X className="size-5" aria-hidden />
            </DialogClose>
          </div>
          <div aria-hidden className="grid shrink-0 overflow-hidden rounded-full">
            <span className="h-1.5 bg-brand-mint" />
            <span className="h-1 bg-brand-caramel" />
            <span className="h-1 bg-brand-cream" />
          </div>
          <nav aria-label="Menu">
            <MenuLinks isOwner={isOwner} />
          </nav>
          <div className="mt-auto flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{businessName}</p>
              <p className="text-sm text-brand-cream/80">{isOwner ? "Gérant" : "Équipe"}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="flex min-h-11 items-center gap-2 rounded-full border border-current px-4 outline-offset-2 focus-visible:outline-3 focus-visible:outline-current"
              >
                <LogOut className="size-5" aria-hidden />
                Se déconnecter
              </button>
            </form>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
