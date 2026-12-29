import { Coffee, Gift, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoyaltyBeans } from "@/components/loyalty-beans";
import { SegmentBadge } from "@/components/segment-badge";
import { SEGMENT_KEYS, SEGMENTS } from "@/config/segments";
import { requireStaff } from "@/lib/auth";
import { getClients, getDashboardStats, getRecentVisits } from "@/lib/data";
import { formatDateTime, plural } from "@/lib/format";
import { countBySegment } from "@/lib/segments";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Accueil" };

/** Un client est « tout près » quand il lui manque ce nombre de cafés, ou moins. */
const CLOSE_TO_REWARD = 2;
const BEANS_ON_COUNTER = 6;

const ON_WALL = {
  filled: "var(--brand-cream)",
  empty: "#2F705A",
  ready: "var(--brand-caramel)",
};

function counterTitle(ready: number, close: number) {
  if (ready > 0) return `${plural(ready, "récompense")} à offrir`;
  if (close > 0) return `${plural(close, "client")} tout près de la récompense`;
  return "Les prochaines récompenses";
}

export default async function DashboardPage() {
  const [{ isOwner, business }, stats, clients, visits] = await Promise.all([
    requireStaff(),
    getDashboardStats(),
    getClients(),
    getRecentVisits(8),
  ]);
  const counts = countBySegment(clients);
  const required = business.stamps_required;
  const started = clients.filter((client) => client.stamps > 0).sort((a, b) => b.stamps - a.stamps);
  const ready = started.filter((client) => client.stamps >= required).length;
  const close = started.filter((client) => client.stamps >= required - CLOSE_TO_REWARD).length;
  const figures = [
    { label: "cafés cette semaine", value: stats.visits_this_week },
    { label: "clients inscrits", value: stats.clients },
    { label: "récompenses offertes", value: stats.rewards_given },
  ];

  return (
    <>
      <h1 className="text-4xl leading-none sm:text-5xl">{business.name}</h1>

      {/* Le comptoir : les cartes des clients posées dessus, la plus remplie en premier. */}
      <section className="overflow-hidden rounded-panel bg-primary text-brand-cream [--bean-gap:var(--primary)]">
        <div className="grid gap-1 px-5 pt-6 sm:px-8 sm:pt-8">
          <h2 className="text-3xl leading-none text-balance sm:text-4xl">{counterTitle(ready, close)}</h2>
          {started.length === 0 && (
            <p className="max-w-prose text-brand-cream/85">
              Scanne la carte d&apos;un client : sa carte apparaît ici dès son premier café.
            </p>
          )}
        </div>
        <ul className="grid min-h-28 grid-cols-3 items-end gap-x-2 gap-y-6 px-3 pt-7 sm:px-6 lg:grid-cols-6">
          {started.slice(0, BEANS_ON_COUNTER).map((client, i) => {
            const missing = required - client.stamps;
            return (
              <li key={client.id} className={cn("min-w-0", i >= 3 && "hidden lg:block")}>
                <Link
                  href={`/clients/${client.id}`}
                  className="grid justify-items-center gap-1 rounded-t-xl px-1 pt-2 text-center hover:bg-white/10"
                >
                  <span className="w-full truncate font-medium">{client.display_name}</span>
                  <span className="text-sm text-brand-cream/85">
                    {missing <= 0 ? "Carte pleine" : `Encore ${plural(missing, "café")}`}
                  </span>
                  <LoyaltyBeans
                    stamps={client.stamps}
                    required={required}
                    colors={ON_WALL}
                    className="mt-2 w-full max-w-28 translate-y-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="relative h-4 bg-brand-cream" />
        <dl className="grid grid-cols-3 gap-2 bg-brand-deep px-5 py-5 sm:px-8">
          {figures.map((figure) => (
            <div
              key={figure.label}
              className="flex flex-col-reverse justify-end sm:flex-row-reverse sm:items-center sm:gap-3"
            >
              <dt className="text-sm leading-tight text-brand-cream/85 sm:max-w-24">{figure.label}</dt>
              <dd className="font-heading text-4xl leading-none">{figure.value.toLocaleString("fr-FR")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section className="grid gap-4">
          <h2 className="text-2xl leading-none">Tes clients</h2>
          {clients.length > 0 && (
            <div className="flex h-5 gap-1" aria-hidden>
              {SEGMENT_KEYS.filter((key) => counts[key] > 0).map((key) => (
                <div
                  key={key}
                  className={cn("rounded-[4px]", SEGMENTS[key].swatch)}
                  style={{ flexGrow: counts[key] }}
                />
              ))}
            </div>
          )}
          <ul className="divide-y rounded-panel bg-card px-2">
            {SEGMENT_KEYS.map((key) => (
              <li key={key} className="flex items-center gap-1 py-1">
                <Link
                  href={`/clients?groupe=${key}`}
                  className="flex min-w-0 flex-1 items-center gap-4 rounded-xl px-3 py-3 hover:bg-muted"
                >
                  <span className="min-w-0 flex-1">
                    <SegmentBadge segment={key} className="font-medium" />
                    <span className="block text-sm text-muted-foreground">{SEGMENTS[key].rule}</span>
                  </span>
                  <span className="font-heading text-3xl leading-none">{counts[key]}</span>
                </Link>
                {isOwner && (
                  <Link
                    href={`/notifications?groupe=${key}`}
                    aria-label={`Écrire un message au groupe ${SEGMENTS[key].label}`}
                    title="Écrire un message"
                    className="flex size-11 shrink-0 items-center justify-center rounded-lg text-primary hover:bg-muted"
                  >
                    <PenLine className="size-5" aria-hidden />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-4">
          <h2 className="text-2xl leading-none">Dernières visites</h2>
          {visits.length === 0 ? (
            <p className="rounded-panel bg-card p-6 text-muted-foreground">
              Aucune visite pour le moment. Le premier café scanné s&apos;affichera ici.
            </p>
          ) : (
            <ul className="rounded-panel bg-card p-2">
              {visits.map((visit) => {
                const isStamp = visit.type === "stamp";
                const Icon = isStamp ? Coffee : Gift;
                return (
                  <li key={visit.id}>
                    <Link
                      href={`/clients/${visit.client.id}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-muted"
                    >
                      <Icon
                        className={cn(
                          "size-9 shrink-0 rounded-lg p-2",
                          isStamp ? "bg-secondary text-primary" : "bg-brand-caramel",
                        )}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{visit.client.display_name}</span>
                        <span className="block text-sm text-muted-foreground">
                          {isStamp
                            ? "1 café"
                            : visit.type === "birthday_offer"
                              ? "Offre d'anniversaire"
                              : "Récompense offerte"}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-muted-foreground">
                        {formatDateTime(visit.created_at)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
