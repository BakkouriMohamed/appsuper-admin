import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CafeStatus } from "@/components/cafe-status";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSuperAdmin } from "@/lib/auth";
import { getCafes } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { AddOwnerForm, ResetPasswordForm, SuspendButton } from "./cafe-forms";

export const metadata: Metadata = { title: "Fiche du café" };

export default async function CafePage({ params }: PageProps<"/cafes/[id]">) {
  await requireSuperAdmin();
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();

  const admin = createAdminClient();
  const [cafes, business, team] = await Promise.all([
    getCafes(),
    admin.from("businesses").select("stamps_required, reward_label").eq("id", id).maybeSingle(),
    admin.from("staff").select("user_id, email, role").eq("business_id", id).order("created_at"),
  ]);
  if (business.error) throw business.error;
  if (team.error) throw team.error;
  const cafe = cafes.find((row) => row.id === id);
  if (!cafe || !business.data) notFound();

  const owners = team.data.filter((member) => member.role === "owner");
  const facts = [
    ["Clients", cafe.clients],
    ["Cartes créées", cafe.cards],
    ["Visites, 30 jours", cafe.visits_30d],
    ["Dernière visite", cafe.last_visit_at ? formatDate(cafe.last_visit_at) : "Aucune"],
    ["Récompense", `${business.data.stamps_required} cafés = ${business.data.reward_label}`],
    ["Équipe", `${owners.length} gérant(s), ${team.data.length - owners.length} employé(s)`],
  ];

  return (
    <>
      <PageHeader
        title={cafe.name}
        description={`Cartes ${cafe.card_prefix} · ajouté le ${formatDate(cafe.created_at)}`}
      >
        <CafeStatus suspended={Boolean(cafe.suspended_at)} />
      </PageHeader>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-xl border bg-card p-6 sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">Gérants</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6">
          <ul className="divide-y">
            {owners.map((owner) => (
              <li key={owner.user_id} className="py-3 first:pt-0">
                <ResetPasswordForm cafeId={cafe.id} userId={owner.user_id} email={owner.email} />
              </li>
            ))}
          </ul>
          <AddOwnerForm cafeId={cafe.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">{cafe.suspended_at ? "Réactiver ce café" : "Suspendre ce café"}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            {cafe.suspended_at
              ? "L'équipe retrouvera l'accès, avec tous ses clients et ses cartes."
              : "L'équipe ne pourra plus se connecter et les cartes seront en pause. Rien n'est supprimé et tu peux réactiver le café quand tu veux."}
          </p>
          <SuspendButton cafeId={cafe.id} name={cafe.name} suspended={Boolean(cafe.suspended_at)} />
        </CardContent>
      </Card>
    </>
  );
}
