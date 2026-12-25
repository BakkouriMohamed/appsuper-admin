import { ChevronRight, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CafeStatus } from "@/components/cafe-status";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { requireSuperAdmin } from "@/lib/auth";
import { getCafes } from "@/lib/data";
import { formatDate, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Cafés" };

export default async function CafesPage() {
  await requireSuperAdmin();
  const cafes = await getCafes();
  const sum = (key: "clients" | "visits_30d") => cafes.reduce((total, cafe) => total + cafe[key], 0);
  const stats = [
    { label: "Cafés actifs", value: cafes.filter((cafe) => !cafe.suspended_at).length },
    { label: "Clients", value: sum("clients") },
    { label: "Visites, 30 jours", value: sum("visits_30d") },
  ];

  return (
    <>
      <PageHeader title="Mes cafés">
        <Button asChild>
          <Link href="/cafes/nouveau">
            <Plus aria-hidden /> Ajouter un café
          </Link>
        </Button>
      </PageHeader>

      <dl className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col justify-between rounded-xl border bg-card p-4">
            <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
            <dd className="font-heading text-2xl font-bold sm:text-3xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {cafes.length === 0 ? (
        <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
          Aucun café pour le moment. Ajoute le premier.
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {cafes.map((cafe) => (
            <li key={cafe.id}>
              <Link href={`/cafes/${cafe.id}`} className="flex items-center gap-4 p-4 hover:bg-muted">
                <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-bold">
                  {cafe.card_prefix}
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-semibold">{cafe.name}</span>
                    <CafeStatus suspended={Boolean(cafe.suspended_at)} />
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {plural(cafe.clients, "client")} · {plural(cafe.visits_30d, "visite")} en 30 jours
                    {cafe.last_visit_at && ` · dernière le ${formatDate(cafe.last_visit_at)}`}
                  </span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
