import { ScanLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SegmentBadge } from "@/components/segment-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEGMENT_KEYS, SEGMENTS } from "@/config/segments";
import { requireStaff } from "@/lib/auth";
import { getClients, getDashboardStats, getRecentVisits } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { countBySegment } from "@/lib/segments";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const [{ isOwner }, stats, clients, visits] = await Promise.all([
    requireStaff(),
    getDashboardStats(),
    getClients(),
    getRecentVisits(5),
  ]);
  const counts = countBySegment(clients);
  const figures = [
    { label: "Clients", value: stats.clients },
    { label: "Visites cette semaine", value: stats.visits_this_week },
    { label: "Récompenses données", value: stats.rewards_given },
  ];

  return (
    <>
      <PageHeader title="Ton café aujourd'hui" description="Les visites et les groupes de clients.">
        <Button asChild size="lg">
          <Link href="/scanner">
            <ScanLine aria-hidden /> Scanner une carte
          </Link>
        </Button>
      </PageHeader>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col gap-1 rounded-xl border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{figure.label}</dt>
            <dd className="font-heading text-3xl font-bold">{figure.value.toLocaleString("fr-FR")}</dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-3">
        <h2 className="text-xl font-bold">Tes clients, par groupe</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SEGMENT_KEYS.map((key) => (
            <div key={key} className="grid gap-3 rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <SegmentBadge segment={key} />
                <span className="font-heading text-2xl font-bold">{counts[key]}</span>
              </div>
              <p className="text-sm text-muted-foreground">{SEGMENTS[key].rule}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link href={`/clients?groupe=${key}`}>Voir la liste</Link>
                </Button>
                {isOwner && (
                  <Button asChild variant="ghost">
                    <Link href={`/notifications?groupe=${key}`}>Écrire un message</Link>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">Dernières visites</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune visite pour le moment.</p>
          ) : (
            <ul className="divide-y">
              {visits.map((visit) => (
                <li key={visit.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <Link href={`/clients/${visit.client.id}`} className="font-semibold hover:underline">
                      {visit.client.display_name}
                    </Link>{" "}
                    · {visit.type === "stamp" ? "+1 café" : "récompense utilisée"}
                  </span>
                  <span className="text-muted-foreground">{formatDateTime(visit.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
