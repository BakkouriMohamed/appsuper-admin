import { ChevronLeft, Gift } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LoyaltyButtons } from "@/components/loyalty-buttons";
import { Stamps } from "@/components/loyalty-card";
import { LiveQrCode } from "@/components/live-qr-code";
import { PageHeader } from "@/components/page-header";
import { requireStaff } from "@/lib/auth";
import { getBirthdayPercent } from "@/lib/birthday-offers";
import { siteUrl } from "@/lib/env";
import { formatBirthday, formatDate, formatDateTime, plural } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { RenameDialog, ReplaceCardDialog, ShowCardDialog } from "./client-dialogs";

export const metadata: Metadata = { title: "Fiche client" };

const HISTORY_LIMIT = 50;

export default async function ClientPage({ params }: PageProps<"/clients/[id]">) {
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const [{ business, isOwner }, clientResult, visitsResult, birthdayPercent] = await Promise.all([
    requireStaff(),
    supabase.from("clients").select("*, cards(code, status)").eq("id", id).maybeSingle(),
    supabase
      .from("visits")
      .select("id, type, card_code, created_at")
      .eq("client_id", id)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT),
    getBirthdayPercent(supabase, id),
  ]);
  if (clientResult.error) throw clientResult.error;
  if (visitsResult.error) throw visitsResult.error;
  const client = clientResult.data;
  if (!client) notFound();
  const visits = visitsResult.data;
  const activeCard = client.cards.find((card) => card.status === "active");

  const remaining = Math.max(business.stamps_required - client.stamps, 0);

  return (
    <>
      <Link href="/clients" className="-mb-3 flex w-fit items-center gap-1 py-1 text-primary hover:underline">
        <ChevronLeft className="size-5" aria-hidden /> Tous les clients
      </Link>
      <PageHeader
        title={client.display_name}
        description={activeCard ? `Carte ${activeCard.code}` : "Aucune carte active"}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-8">
        <section className="grid gap-5 rounded-panel bg-card p-5 sm:p-6">
          <div className="grid gap-4 rounded-xl bg-brand-cream p-5 text-(--logo-brown)">
            <div className="mx-auto w-full max-w-72">
              <Stamps
                stamps={Math.min(client.stamps, business.stamps_required)}
                required={business.stamps_required}
              />
            </div>
            <p className="text-center font-heading text-4xl leading-none" aria-hidden>
              {client.stamps}
              <span className="text-xl"> sur {business.stamps_required}</span>
            </p>
          </div>
          <p className="text-center text-lg">
            {remaining === 0
              ? `Carte pleine : ${business.reward_label}`
              : `Encore ${plural(remaining, "café")} avant : ${business.reward_label}`}
          </p>
          {activeCard && (
            <LoyaltyButtons
              clientId={client.id}
              rewardReady={remaining === 0}
              rewardLabel={business.reward_label}
              birthdayPercent={birthdayPercent}
            />
          )}
        </section>

        <div className="grid gap-6">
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
                <LiveQrCode
                  url={`${siteUrl()}/c/${activeCard.code}`}
                  label={`Carte de ${client.display_name}`}
                  className="mx-auto w-full max-w-64"
                />
              </ShowCardDialog>
            )}
          </div>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {[
              ["Cafés au total", client.total_visits],
              ["Récompenses", client.rewards_redeemed],
              ["Téléphone", client.phone ? formatPhone(client.phone) : "Non renseigné"],
              ["Google Wallet", client.wallet_object_id ? "Carte créée" : "Pas encore"],
              ["Client depuis", formatDate(client.created_at)],
              ["Anniversaire", client.birthday ? formatBirthday(client.birthday) : "Non renseigné"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-input/60 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <section className="grid gap-4">
            <h2 className="text-2xl leading-none">Historique</h2>
            {visits.length === 0 ? (
              <p className="text-muted-foreground">Aucune visite pour le moment.</p>
            ) : (
              <ul className="divide-y rounded-panel bg-card px-5">
                {visits.map((visit) => (
                  <li key={visit.id} className="flex justify-between gap-3 py-3">
                    <span className="flex items-center gap-2.5 font-medium">
                      {visit.type === "stamp" ? (
                        "1 café"
                      ) : (
                        <>
                          {visit.type === "birthday_offer" ? "Offre d'anniversaire" : "Récompense offerte"}
                          <Gift className="size-7 rounded-md bg-brand-caramel p-1.5" aria-hidden />
                        </>
                      )}
                    </span>
                    <span className="text-muted-foreground">{formatDateTime(visit.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
            {visits.length === HISTORY_LIMIT && (
              <p className="text-sm text-muted-foreground">Les {HISTORY_LIMIT} dernières lignes.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
