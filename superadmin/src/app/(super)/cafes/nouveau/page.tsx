import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireSuperAdmin } from "@/lib/auth";
import { adminSiteUrl } from "@/lib/env";
import { CreateCafeForm } from "./create-cafe-form";

export const metadata: Metadata = { title: "Ajouter un café" };

export default async function NewCafePage() {
  await requireSuperAdmin();
  return (
    <div className="mx-auto grid w-full max-w-xl gap-6">
      <PageHeader
        title="Ajouter un café"
        description="Le café et le compte de son gérant sont créés ensemble."
      />
      <CreateCafeForm adminSiteUrl={adminSiteUrl()} />
    </div>
  );
}
