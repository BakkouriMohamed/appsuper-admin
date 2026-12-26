import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { NavLinks, SettingsLink } from "@/components/nav-links";
import { requireStaff } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="min-h-dvh md:flex">
      <div className="bg-primary text-brand-cream md:sticky md:top-0 md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col md:p-4">
        <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-4 md:mb-8 md:px-2 md:pt-3">
          <Logo onDark className="h-9 text-brand-cream md:h-11" />
          <div className="flex md:hidden">
            {staff.isOwner && <SettingsLink />}
            <LogoutButton />
          </div>
        </div>
        <nav
          aria-label="Menu principal"
          className="fixed inset-x-0 bottom-0 z-40 bg-primary p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:static md:p-0"
        >
          <NavLinks isOwner={staff.isOwner} />
        </nav>
        <div className="mt-auto hidden items-center justify-between gap-2 pl-2 md:flex">
          <div className="min-w-0">
            <p className="truncate font-medium">{staff.business.name}</p>
            <p className="text-sm text-brand-cream/80">{staff.isOwner ? "Gérant" : "Équipe"}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
      <main className="mx-auto grid w-full max-w-6xl min-w-0 content-start gap-6 px-4 pt-7 pb-32 md:gap-8 md:p-10">
        {children}
      </main>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        aria-label="Se déconnecter"
        title="Se déconnecter"
        className="flex size-11 items-center justify-center rounded-lg hover:bg-white/10"
      >
        <LogOut className="size-5" aria-hidden />
      </button>
    </form>
  );
}
