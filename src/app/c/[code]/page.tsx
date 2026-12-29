import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { GoogleWalletButton } from "@/components/google-wallet-button";
import { LoyaltyButtons } from "@/components/loyalty-buttons";
import { LiveRefresh } from "@/components/live-refresh";
import { LoyaltyBeans, CoffeeCount } from "@/components/loyalty-beans";
import { QrCode } from "@/components/qr-code";
import { birthdayMessage } from "@/config/birthday";
import { MESSAGE_VISIBLE_DAYS } from "@/config/cards";
import { getCardTheme } from "@/config/themes";
import { getStaff } from "@/lib/auth";
import { getBirthdayPercent } from "@/lib/birthday-offers";
import { siteUrl } from "@/lib/env";
import { plural } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPushPublicKey } from "@/lib/push";
import { isWalletEnabled } from "@/lib/wallet";
import { publicCode } from "@/lib/wallet/pass";
import { PushToggle } from "./push-toggle";

export async function generateMetadata({ params }: PageProps<"/c/[code]">): Promise<Metadata> {
  const { code } = await params;
  // Le manifeste permet d'ajouter la carte à l'écran d'accueil : l'iPhone l'exige pour les notifications.
  return { title: { absolute: "Ma carte de fidélité" }, manifest: `/c/${code}/manifeste` };
}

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

/** Derniers messages du café pour ce client. */
async function getMessages(clientId: string) {
  const { data, error } = await createAdminClient()
    .from("notification_recipients")
    .select("notification:notifications!inner(id, title, body)")
    .eq("client_id", clientId)
    .gte("created_at", new Date(Date.now() - MESSAGE_VISIBLE_DAYS * 86_400_000).toISOString())
    .order("created_at", { ascending: false })
    .limit(3);
  // La carte doit s'ouvrir au comptoir même si les messages ne se chargent pas.
  if (error) console.error(error);
  return (data ?? []).map((row) => row.notification);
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
        <h1 className="text-4xl leading-none">{REFUSED_TITLES[card.reason]}</h1>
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
  const [birthdayPercent, messages, pushKey] = await Promise.all([
    getBirthdayPercent(createAdminClient(), card.client_id),
    isCafeStaff ? [] : getMessages(card.client_id),
    isCafeStaff
      ? null
      : getPushPublicKey().catch((error) => {
          console.error(error);
          return null;
        }),
  ]);
  const birthday =
    birthdayPercent !== null ? birthdayMessage(card.business_name, birthdayPercent, null) : null;
  const theme = getCardTheme(card.business_slug);
  const remaining = Math.max(card.stamps_required - card.stamps, 0);

  return (
    <main className="min-h-dvh p-4" style={{ background: theme.background }}>
      <div className="mx-auto grid max-w-md gap-5">
        <section
          className="grid gap-4 rounded-panel p-6 text-center text-white"
          style={{ background: theme.card, "--bean-gap": theme.card } as React.CSSProperties}
        >
          <h1 className="text-4xl leading-none text-balance">{card.business_name}</h1>
          <LoyaltyBeans
            stamps={card.stamps}
            required={card.stamps_required}
            colors={{ filled: theme.accent, empty: "rgb(255 255 255 / 0.16)", ready: theme.accent }}
            className="mx-auto w-full max-w-72"
          >
            <CoffeeCount stamps={card.stamps} required={card.stamps_required} />
          </LoyaltyBeans>
          <p className="text-xl font-medium text-balance">
            {remaining === 0
              ? `Récompense prête : ${card.reward_label}`
              : `Encore ${plural(remaining, "café")} avant : ${card.reward_label}`}
          </p>
          <div className="flex justify-between gap-4 text-sm opacity-85">
            <p>{card.display_name}</p>
            <p>{publicCode(card.code)}</p>
          </div>
        </section>

        {isCafeStaff ? (
          <>
            <LoyaltyButtons
              clientId={card.client_id}
              cardCode={card.code}
              rewardReady={remaining === 0}
              rewardLabel={card.reward_label}
              birthdayPercent={birthdayPercent}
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
            {birthday && (
              <section
                className="grid gap-1 rounded-panel p-5"
                style={{ background: theme.accent, color: theme.onAccent }}
              >
                <h2 className="text-2xl leading-tight">{birthday.title}</h2>
                <p>{birthday.body}</p>
              </section>
            )}
            {pushKey && <PushToggle code={card.code} cafe={card.business_name} publicKey={pushKey} />}
            {messages.length > 0 && (
              <section aria-label={`Messages de ${card.business_name}`} className="grid gap-3">
                {messages.map((message) => (
                  <article key={message.id} className="grid gap-1 rounded-panel bg-white p-5">
                    <h2 className="text-xl leading-tight">{message.title}</h2>
                    <p className="whitespace-pre-line">{message.body}</p>
                  </article>
                ))}
              </section>
            )}
            {isWalletEnabled() && !isIphone && (
              <div className="grid gap-2">
                <GoogleWalletButton code={card.code} />
                {wallet === "erreur" && (
                  <p role="alert" className="text-center text-sm text-[#6B4300]">
                    L&apos;ajout à Google Wallet n&apos;a pas marché. Réessaie, ou utilise cette page au
                    comptoir.
                  </p>
                )}
              </div>
            )}
            <section className="grid justify-items-center gap-3 rounded-panel bg-white p-5 text-center">
              <QrCode
                value={`${siteUrl()}/c/${card.code}`}
                label="QR code de ta carte"
                className="w-full max-w-52"
              />
              <p className="font-medium text-balance">Montre ce code au comptoir à chaque café.</p>
              {isIphone && !pushKey && (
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
