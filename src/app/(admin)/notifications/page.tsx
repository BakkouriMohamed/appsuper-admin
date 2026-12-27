import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MESSAGE_VISIBLE_DAYS } from "@/config/cards";
import { isSegment, SEGMENT_KEYS, SEGMENTS } from "@/config/segments";
import { requireOwner } from "@/lib/auth";
import { getClients, getSuggestions } from "@/lib/data";
import { formatDateTime, plural } from "@/lib/format";
import { countBySegment } from "@/lib/segments";
import { createClient } from "@/lib/supabase/server";
import { isWalletEnabled } from "@/lib/wallet";
import { NotificationForm } from "./notification-form";

export const metadata: Metadata = { title: "Messages" };

const STATUS_LABELS: Record<string, string> = { draft: "Brouillon", sent: "Envoyé", failed: "Échec" };

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const { groupe } = await searchParams;
  const supabase = await createClient();
  const [, clients, suggestions, { data: notifications, error }] = await Promise.all([
    requireOwner(),
    getClients(),
    getSuggestions(),
    supabase
      .from("notifications")
      .select(
        "id, target, segment, title, body, status, notified_count, created_at, client:clients!notifications_client_id_fkey(display_name), recipients:notification_recipients(count)",
      )
      .order("created_at", { ascending: false })
      .limit(50),
  ]);
  if (error) throw error;
  const walletEnabled = isWalletEnabled();
  const counts = countBySegment(clients);
  const firstGroup = SEGMENT_KEYS.find((key) => counts[key] > 0) ?? SEGMENT_KEYS[0];
  const defaultTarget = `segment:${isSegment(groupe) ? groupe : firstGroup}`;

  return (
    <>
      <PageHeader title="Messages" />
      <p className="max-w-prose text-muted-foreground">
        {walletEnabled
          ? `Le message s'affiche sur la carte des clients pendant ${MESSAGE_VISIBLE_DAYS} jours. Ceux qui l'ont dans Google Wallet reçoivent aussi une notification, 3 par jour au maximum, cafés ajoutés compris.`
          : `Le message s'affiche sur la carte web des clients pendant ${MESSAGE_VISIBLE_DAYS} jours. La notification sur le téléphone partira aussi quand Google Wallet sera connecté.`}
      </p>

      <Card>
        <CardContent>
          <NotificationForm
            suggestions={suggestions.filter((suggestion) => suggestion.title)}
            key={defaultTarget}
            defaultTarget={defaultTarget}
            segments={SEGMENT_KEYS.map((key) => ({
              value: `segment:${key}`,
              label: `${SEGMENTS[key].label} (${counts[key]})`,
            }))}
            clients={clients.map((client) => ({ value: `client:${client.id}`, label: client.display_name }))}
          />
        </CardContent>
      </Card>

      {notifications.length > 0 && (
        <section className="grid gap-3">
          <h2 className="text-2xl leading-none">Messages enregistrés</h2>
          <ul className="grid gap-3">
            {notifications.map((notification) => (
              <li key={notification.id} className="grid gap-2 rounded-panel bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-lg font-medium">{notification.title}</p>
                  <Badge variant="secondary">{STATUS_LABELS[notification.status]}</Badge>
                </div>
                <p className="whitespace-pre-line">{notification.body}</p>
                <p className="text-sm text-muted-foreground">
                  Pour{" "}
                  {isSegment(notification.segment)
                    ? SEGMENTS[notification.segment].label
                    : notification.client?.display_name}
                  , le {formatDateTime(notification.created_at)}
                  {notification.status === "sent" &&
                    ` · ${plural(notification.recipients[0].count, "carte")}, ${plural(notification.notified_count, "notification")}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
