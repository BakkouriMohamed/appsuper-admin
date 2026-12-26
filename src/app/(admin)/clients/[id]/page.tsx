import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LoyaltyButtons } from "@/components/loyalty-buttons";
import { QrCode } from "@/components/qr-code";
import { PageHeader } from "@/components/page-header";
import { StampDots } from "@/components/stamp-dots";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireStaff } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { formatBirthday, formatDate, formatDateTime } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { RenameDialog, ReplaceCardDialog, ShowCardDialog } from "./client-dialogs";

export const metadata: Metadata = { title: "Fiche client" };

const HISTORY_LIMIT = 50;

export default async function ClientPage({ params }: PageProps<"/clients/[id]">) {
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [{ business, isOwner }, clientResult, visitsResult] = await Promise.all([
    requireStaff(),
    supabase.from("clients").select("*, cards(code, status)").eq("id", id).maybeSingle(),
    supabase
      .from("visits")
      .select("id, type, card_code, created_at")
      .eq("client_id", id)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT),
  ]);
  if (clientResult.error) throw clientResult.error;
  if (visitsResult.error) throw visitsResult.error;
  const client = clientResult.data;
  if (!client) notFound();
  const visits = visitsResult.data;
  const activeCard = client.cards.find((card) => card.status === "active");

  return (
    <>
      <Link href="/clients" className="text-sm font-medium text-primary">
        ← Tous les clients
      </Link>
      <PageHeader
        title={client.display_name}
        description={activeCard ? `Carte ${activeCard.code}` : "Aucune carte active"}
      >
        <div className="flex flex-wrap gap-2">
          {isOwner && (
            <>
              <RenameDialog
                clientId={client.id}
                displayName={client.display_name}
                firstName={client.first_name}
                birthday={client.birthday}
              />
              <ReplaceCardDialog clientId={client.id} displayName={client.display_name} />
            </>
          )}
          {activeCard && (
            <ShowCardDialog>
              <QrCode
                value={`${siteUrl()}/c/${activeCard.code}`}
                label={`Carte de ${client.display_name}`}
                className="mx-auto w-full max-w-64"
              />
            </ShowCardDialog>
          )}
        </div>
      </PageHeader>

      <Card>
        <CardContent className="grid gap-5">
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-heading text-3xl font-bold">
              {client.stamps} / {business.stamps_required}
            </p>
            <p className="text-sm text-muted-foreground">{business.reward_label}</p>
          </div>
          <StampDots
            stamps={client.stamps}
            required={business.stamps_required}
            color="#1F6650"
            onColor="#FFFFFF"
          />
          {activeCard && (
            <LoyaltyButtons
              clientId={client.id}
              rewardReady={client.stamps >= business.stamps_required}
              rewardLabel={business.reward_label}
            />
          )}
        </CardContent>
      </Card>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          ["Cafés au total", client.total_visits],
          ["Récompenses", client.rewards_redeemed],
          ["Téléphone", client.phone ? formatPhone(client.phone) : "Non renseigné"],
          ["Google Wallet", client.wallet_object_id ? "Carte créée" : "Pas encore"],
          ["Client depuis", formatDate(client.created_at)],
          ["Anniversaire", client.birthday ? formatBirthday(client.birthday) : "Non renseigné"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg">Historique</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune visite pour le moment.</p>
          ) : (
            <ul className="divide-y">
              {visits.map((visit) => (
                <li key={visit.id} className="flex justify-between gap-3 py-3 text-sm">
                  <span className="font-medium">
                    {visit.type === "stamp" ? "+1 café" : "Récompense utilisée"}
                  </span>
                  <span className="text-muted-foreground">{formatDateTime(visit.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
          {visits.length === HISTORY_LIMIT && (
            <p className="pt-3 text-xs text-muted-foreground">Les {HISTORY_LIMIT} dernières lignes.</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
