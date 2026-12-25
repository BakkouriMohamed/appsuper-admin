import { LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { requireSuperAdmin } from "@/lib/auth";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireSuperAdmin();
  return (
    <div className="min-h-dvh">
      <header className="bg-primary text-brand-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3 rounded-lg">
            <Logo onDark className="h-9 shrink-0 text-brand-cream" />
            <span className="rounded-full bg-brand-yellow px-2.5 py-0.5 text-xs font-semibold text-foreground">
              Super-admin
            </span>
          </Link>
          <form action={logout} className="flex min-w-0 items-center gap-3">
            <span className="hidden truncate text-sm text-brand-cream/85 sm:block">{email}</span>
            <button
              type="submit"
              aria-label="Se déconnecter"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <LogOut className="size-5" aria-hidden />
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-5xl content-start gap-6 p-4 md:p-8">{children}</main>
    </div>
  );
}
