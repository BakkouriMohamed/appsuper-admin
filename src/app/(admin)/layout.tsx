import { BottomLinks } from "@/components/nav-links";
import { SiteHeader } from "@/components/site-header";
import { requireStaff } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="min-h-dvh">
      <SiteHeader businessName={staff.business.name} isOwner={staff.isOwner} />
      <main className="mx-auto grid w-full max-w-6xl min-w-0 content-start gap-6 px-4 pt-24 pb-32 md:gap-8 md:px-10 lg:pt-28 lg:pb-12 xl:px-0">
        {children}
      </main>
      <nav
        aria-label="Raccourcis"
        className="glass-bar fixed inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full p-1.5 lg:hidden"
      >
        <BottomLinks isOwner={staff.isOwner} />
      </nav>
    </div>
  );
}
