import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { isSegment, SEGMENT_KEYS, SEGMENTS } from "@/config/segments";
import { requireOwner } from "@/lib/auth";
import { getClients } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { countBySegment } from "@/lib/segments";
import { createClient } from "@/lib/supabase/server";
import { isWalletEnabled } from "@/lib/wallet";
import { NotificationForm } from "./notification-form";

export const metadata: Metadata = { title: "Messages" };

const STATUS_LABELS: Record<string, string> = { draft: "Brouillon", sent: "Envoyé", failed: "Échec" };

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const { groupe } = await searchParams;
  const supabase = await createClient();
  const [, clients, { data: notifications, error }] = await Promise.all([
    requireOwner(),
    getClients(),
    supabase
      .from("notifications")
      .select("id, target, segment, title, body, status, created_at, client:clients(display_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);
  if (error) throw error;
  const walletEnabled = isWalletEnabled();
  const counts = countBySegment(clients);
  const defaultTarget = `segment:${isSegment(groupe) ? groupe : SEGMENT_KEYS[0]}`;

  return (
    <>
      <PageHeader title="Messages" description="Pour les cartes Google Wallet de tes clients." />
      <p className="rounded-xl bg-[#E6EEF8] p-4 text-sm text-[#1E4E8C]">
        {walletEnabled
          ? "Le message arrive en notification chez les clients qui ont la carte dans Google Wallet. Google limite à 3 notifications par carte et par jour, cafés ajoutés compris."
          : "L'envoi n'est pas encore branché : tes messages sont gardés en brouillon jusqu'à la connexion à Google Wallet."}
      </p>

      <Card>
        <CardContent>
          <NotificationForm
            canSend={walletEnabled}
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
          <h2 className="text-xl font-bold">Messages enregistrés</h2>
          <ul className="grid gap-3">
            {notifications.map((notification) => (
              <li key={notification.id} className="grid gap-2 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{notification.title}</p>
                  <Badge variant="secondary">{STATUS_LABELS[notification.status]}</Badge>
                </div>
                <p className="text-sm whitespace-pre-line">{notification.body}</p>
                <p className="text-xs text-muted-foreground">
                  Pour{" "}
                  {isSegment(notification.segment)
                    ? SEGMENTS[notification.segment].label
                    : notification.client?.display_name}{" "}
                  · {formatDateTime(notification.created_at)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
