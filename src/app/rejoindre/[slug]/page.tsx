import { Gift } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LoyaltyBeans } from "@/components/loyalty-beans";
import { getCardTheme } from "@/config/themes";
import { plural } from "@/lib/format";
import { getRememberedCard } from "@/lib/public-card";
import { getPushPublicKey } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";
import { joinCafe } from "./actions";
import { JoinForm } from "./join-form";

export const metadata: Metadata = { title: { absolute: "Créer ma carte de fidélité" } };

/** Page ouverte par la plaque du comptoir. */
export default async function JoinPage({ params }: PageProps<"/rejoindre/[slug]">) {
  const { slug } = await params;
  const remembered = await getRememberedCard(slug);
  const admin = createAdminClient();
  const [{ data: business, error }, card, pushKey] = await Promise.all([
    admin
      .from("businesses")
      .select("id, name, stamps_required, reward_label, suspended_at, birthday_enabled, birthday_percent")
      .eq("slug", slug)
      .maybeSingle(),
    remembered
      ? admin
          .from("cards")
          .select("code, business_id")
          .eq("code", remembered)
          .eq("status", "active")
          .maybeSingle()
      : null,
    getPushPublicKey().catch((error) => {
      console.error(error);
      return null;
    }),
  ]);
  if (error) throw error;
  if (!business) notFound();
  if (card?.data?.business_id === business.id) redirect(`/c/${card.data.code}`);

  const theme = getCardTheme(slug);
  return (
    <main className="flex min-h-dvh flex-col" style={{ background: theme.card }}>
      <header
        className="mx-auto grid w-full max-w-md grid-cols-[1fr_auto] items-center gap-4 px-6 py-8 text-white"
        style={{ "--bean-gap": theme.card } as React.CSSProperties}
      >
        <div className="grid gap-3">
          <h1 className="text-4xl leading-none text-balance">{business.name}</h1>
          <p className="text-lg leading-snug text-balance">
            {plural(business.stamps_required, "café acheté", "cafés achetés")}&nbsp;: {business.reward_label}
          </p>
        </div>
        {/* La carte pleine : ce que le client va gagner. */}
        <LoyaltyBeans
          stamps={business.stamps_required}
          required={business.stamps_required}
          colors={{ filled: theme.accent, empty: theme.accent, ready: theme.accent }}
          className="w-32"
        >
          <Gift className="size-8" />
        </LoyaltyBeans>
      </header>
      <section className="flex-1 rounded-t-panel bg-card px-6 pt-8 pb-10">
        <div className="mx-auto grid max-w-md gap-6">
          {business.suspended_at ? (
            <p className="text-center">La carte de fidélité de {business.name} est en pause.</p>
          ) : (
            <>
              <h2 className="text-3xl leading-none">Crée ta carte de fidélité</h2>
              <JoinForm
                cafe={business.name}
                pushKey={pushKey}
                birthdayPercent={business.birthday_enabled ? business.birthday_percent : null}
                action={joinCafe.bind(null, slug)}
                colors={{ background: theme.accent, color: theme.onAccent }}
              />
            </>
          )}
        </div>
      </section>
    </main>
  );
}
