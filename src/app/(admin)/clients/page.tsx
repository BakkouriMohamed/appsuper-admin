import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { SegmentBadge } from "@/components/segment-badge";
import { StampCardMini } from "@/components/stamp-card-mini";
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
          className="h-12"
        />
        <Button type="submit" size="lg" aria-label="Chercher">
          <Search aria-hidden /> <span className="max-sm:hidden">Chercher</span>
        </Button>
      </Form>

      <nav aria-label="Filtrer par groupe" className="-mx-1 flex flex-wrap gap-1">
        {filters.map((filter) => {
          const active = filter.key === segment;
          return (
            <Link
              key={filter.label}
              href={filterHref(filter.key)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-lg px-3.5",
                active ? "bg-primary font-medium text-primary-foreground" : "hover:bg-card",
              )}
            >
              {filter.label}
              <span className={active ? "opacity-80" : "text-muted-foreground"}>{filter.count}</span>
            </Link>
          );
        })}
      </nav>

      {clients.length === 0 ? (
        <p className="rounded-panel bg-card p-8 text-center text-muted-foreground">
          {all.length === 0
            ? "Aucun client pour le moment. Les clients s'inscrivent avec la plaque du comptoir (page Cartes)."
            : "Aucun client ne correspond à cette recherche."}
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-panel bg-card">
          {clients.map((client) => (
            <li key={client.id}>
              <Link
                href={`/clients/${client.id}`}
                className="flex items-center gap-4 px-4 py-3 hover:bg-muted sm:px-6"
              >
                <StampCardMini stamps={client.stamps} required={business.stamps_required} className="w-16" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-medium">{client.display_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {client.last_visit_at
                      ? `Venu le ${formatDate(client.last_visit_at)}`
                      : "Pas encore de café"}
                  </p>
                </div>
                <SegmentBadge segment={client.segment} className="w-28 text-sm max-sm:hidden" />
                <span className="w-20 text-right whitespace-nowrap">
                  <span className="font-heading text-3xl leading-none">{client.stamps}</span>
                  <span className="text-sm text-muted-foreground"> sur {business.stamps_required}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
