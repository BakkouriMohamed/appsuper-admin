import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { GoogleWalletButton } from "@/components/google-wallet-button";
import { LoyaltyButtons } from "@/components/loyalty-buttons";
import { LiveRefresh } from "@/components/live-refresh";
import { QrCode } from "@/components/qr-code";
import { StampDots } from "@/components/stamp-dots";
import { getCardTheme } from "@/config/themes";
import { getStaff } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { plural } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { isWalletEnabled } from "@/lib/wallet";
import { publicCode } from "@/lib/wallet/pass";

export const metadata: Metadata = { title: { absolute: "Ma carte de fidélité" } };

type OpenedCard =
  | { ok: false; reason: "unknown" }
  | { ok: false; reason: "disabled" | "suspended"; business_name: string; business_slug: string }
  | {
      ok: true;
      code: string;
      business_id: string;
      business_name: string;
      business_slug: string;
      stamps_required: number;
      reward_label: string;
      client_id: string;
      display_name: string;
      stamps: number;
    };

const REFUSED_TITLES = {
  unknown: "Carte inconnue",
  disabled: "Carte désactivée",
  suspended: "Carte en pause",
};

/** Premier scan : la fonction SQL crée la fiche « Client N ». */
async function openCard(code: string): Promise<OpenedCard> {
  const { data, error } = await createAdminClient().rpc("open_card", { p_code: code });
  if (error) throw error;
  return data as OpenedCard;
}

export default async function CardPage({ params, searchParams }: PageProps<"/c/[code]">) {
  const { code } = await params;
  const [card, staff, { wallet }, requestHeaders] = await Promise.all([
    openCard(decodeURIComponent(code)),
    getStaff(),
    searchParams,
    headers(),
  ]);
  // Google Wallet n'existe pas sur iPhone pour ce type de carte : la page web sert de carte.
  const isIphone = /iPhone|iPad|iPod/.test(requestHeaders.get("user-agent") ?? "");

  if (!card.ok) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-2xl font-bold">{REFUSED_TITLES[card.reason]}</h1>
        <p className="max-w-xs text-muted-foreground">
          {card.reason === "unknown"
            ? "Ce lien ne correspond à aucune carte. Demande de l'aide au comptoir."
            : card.reason === "disabled"
              ? `Cette carte a été remplacée. Demande ta nouvelle carte à ${card.business_name}.`
              : `La carte de fidélité de ${card.business_name} est en pause. Tes cafés sont gardés.`}
        </p>
      </main>
    );
  }

  const isCafeStaff = staff?.business.id === card.business_id;
  const theme = getCardTheme(card.business_slug);
  const remaining = Math.max(card.stamps_required - card.stamps, 0);

  return (
    <main className="min-h-dvh p-4" style={{ background: theme.background }}>
      <div className="mx-auto grid max-w-md gap-5">
        <section
          className="grid gap-5 rounded-3xl p-6 text-white shadow-lg"
          style={{ background: theme.card }}
        >
          <div>
            <p className="text-sm opacity-80">Carte de fidélité</p>
            <h1 className="text-2xl font-bold">{card.business_name}</h1>
          </div>
          <StampDots
            stamps={card.stamps}
            required={card.stamps_required}
            color={theme.accent}
            onColor={theme.onAccent}
          />
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm opacity-80">{card.display_name}</p>
              <p className="font-heading text-3xl font-bold">
                {card.stamps} / {card.stamps_required}
              </p>
            </div>
            <p className="text-sm opacity-80">{publicCode(card.code)}</p>
          </div>
          <p
            className="rounded-xl px-4 py-3 text-center font-semibold"
            style={{ background: theme.accent, color: theme.onAccent }}
          >
            {remaining === 0
              ? `Récompense prête : ${card.reward_label}`
              : `Encore ${plural(remaining, "café")} avant : ${card.reward_label}`}
          </p>
        </section>

        {isCafeStaff ? (
          <>
            <LoyaltyButtons
              clientId={card.client_id}
              cardCode={card.code}
              rewardReady={remaining === 0}
              rewardLabel={card.reward_label}
            />
            <Link
              href={`/clients/${card.client_id}`}
              className="py-3 text-center text-sm font-medium underline underline-offset-4"
            >
              Voir la fiche de {card.display_name}
            </Link>
          </>
        ) : (
          <>
            <LiveRefresh />
            {isWalletEnabled() && !isIphone && (
              <div className="grid gap-2">
                <GoogleWalletButton code={card.code} />
                {wallet === "erreur" && (
                  <p role="alert" className="text-center text-sm text-[#8A440A]">
                    L&apos;ajout à Google Wallet n&apos;a pas marché. Réessaie, ou utilise cette page au
                    comptoir.
                  </p>
                )}
              </div>
            )}
            <section className="grid justify-items-center gap-3 rounded-3xl bg-white p-5 text-center">
              <QrCode
                value={`${siteUrl()}/c/${card.code}`}
                label="QR code de ta carte"
                className="w-full max-w-52"
              />
              <p className="font-semibold text-balance">Montre ce code au comptoir à chaque café.</p>
              {isIphone && (
                <p className="text-sm text-muted-foreground">
                  Pour garder ta carte : touche Partager, puis «&nbsp;Sur l&apos;écran d&apos;accueil&nbsp;».
                </p>
              )}
            </section>
            <Link
              href={`/login?next=${encodeURIComponent(`/c/${card.code}`)}`}
              className="py-3 text-center text-xs text-muted-foreground underline underline-offset-4"
            >
              Espace personnel du café
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
