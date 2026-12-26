import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SegmentBadge } from "@/components/segment-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSegment, SEGMENT_KEYS, SEGMENTS } from "@/config/segments";
import { requireStaff } from "@/lib/auth";
import { getClients } from "@/lib/data";
import { formatDate, plural } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { countBySegment } from "@/lib/segments";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Clients" };

/** Recherche sans tenir compte des accents ni des majuscules. */
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default async function ClientsPage({ searchParams }: PageProps<"/clients">) {
  const [{ business }, all] = await Promise.all([requireStaff(), getClients()]);
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const segment = isSegment(params.groupe) ? params.groupe : null;

  const counts = countBySegment(all);
  const needle = normalize(query);
  const clients = all.filter(
    (client) =>
      (!segment || client.segment === segment) &&
      (!needle ||
        normalize(
          `${client.display_name} client ${client.number} ${client.card_code ?? ""} ${client.phone ? `${client.phone} ${formatPhone(client.phone)} ${formatPhone(client.phone).replaceAll(" ", "")}` : ""}`,
        ).includes(needle)),
  );

  const filterHref = (key: string | null) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (key) search.set("groupe", key);
    return `/clients${search.size ? `?${search}` : ""}`;
  };
  const filters = [
    { key: null, label: "Tous", count: all.length },
    ...SEGMENT_KEYS.map((key) => ({ key, label: SEGMENTS[key].label, count: counts[key] })),
  ];

  return (
    <>
      <PageHeader title="Clients" description={plural(all.length, "client")} />

      <Form action="/clients" className="flex gap-2">
        {segment && <input type="hidden" name="groupe" value={segment} />}
        <Input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Chercher un client"
          placeholder="Prénom, téléphone, CHS-0012…"
          className="bg-card"
        />
        <Button type="submit">Chercher</Button>
      </Form>

      <nav aria-label="Filtrer par groupe" className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = filter.key === segment;
          return (
            <Link
              key={filter.label}
              href={filterHref(filter.key)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold",
                active ? "bg-foreground text-background" : "bg-card",
              )}
            >
              {filter.label} · {filter.count}
            </Link>
          );
        })}
      </nav>

      {clients.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          {all.length === 0
            ? "Aucun client pour le moment. Les clients s'inscrivent avec la plaque du comptoir (page Cartes)."
            : "Aucun client ne correspond à cette recherche."}
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {clients.map((client) => (
            <li key={client.id}>
              <Link href={`/clients/${client.id}`} className="flex items-center gap-3 p-4 hover:bg-muted">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{client.display_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {client.last_visit_at
                      ? `Venu le ${formatDate(client.last_visit_at)}`
                      : "Pas encore de café"}
                  </p>
                </div>
                <SegmentBadge segment={client.segment} />
                <span className="w-12 text-right font-heading font-bold">
                  {client.stamps}/{business.stamps_required}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
