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
        className="fixed inset-x-0 bottom-0 z-40 bg-primary p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <BottomLinks isOwner={staff.isOwner} />
      </nav>
    </div>
  );
}
