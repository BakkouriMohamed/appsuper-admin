import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { requireStaff } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="min-h-dvh md:flex">
      <div className="bg-primary text-brand-cream md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:gap-6 md:p-4">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-2">
          <div className="min-w-0">
            <Logo onDark className="h-9 text-brand-cream" />
            <p className="mt-1 truncate text-sm text-brand-cream/85">
              {staff.business.name} · {staff.isOwner ? "Gérant" : "Équipe"}
            </p>
          </div>
          <form action={logout}>
            <button
              type="submit"
              aria-label="Se déconnecter"
              className="flex size-11 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <LogOut className="size-5" aria-hidden />
            </button>
          </form>
        </div>
        <nav
          aria-label="Menu principal"
          className="fixed inset-x-0 bottom-0 z-40 bg-primary p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:static md:p-0"
        >
          <NavLinks isOwner={staff.isOwner} />
        </nav>
      </div>
      <main className="mx-auto grid w-full max-w-5xl content-start gap-6 p-4 pb-28 md:p-8">{children}</main>
    </div>
  );
}
