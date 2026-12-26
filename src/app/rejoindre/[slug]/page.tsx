import { Coffee } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCardTheme } from "@/config/themes";
import { getRememberedCard } from "@/lib/public-card";
import { createAdminClient } from "@/lib/supabase/admin";
import { joinCafe } from "./actions";
import { JoinForm } from "./join-form";

export const metadata: Metadata = { title: { absolute: "Créer ma carte de fidélité" } };

/** Page ouverte par la plaque du comptoir. */
export default async function JoinPage({ params }: PageProps<"/rejoindre/[slug]">) {
  const { slug } = await params;
  const remembered = await getRememberedCard(slug);
  const admin = createAdminClient();
  const [{ data: business, error }, card] = await Promise.all([
    admin
      .from("businesses")
      .select("id, name, stamps_required, reward_label, suspended_at")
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
  ]);
  if (error) throw error;
  if (!business) notFound();
  if (card?.data?.business_id === business.id) redirect(`/c/${card.data.code}`);

  const theme = getCardTheme(slug);
  return (
    <main className="flex min-h-dvh flex-col" style={{ background: theme.card }}>
      <header className="mx-auto grid w-full max-w-md gap-3 px-6 pt-10 pb-8 text-white">
        <span
          className="flex size-14 items-center justify-center rounded-full"
          style={{ background: theme.accent, color: theme.onAccent }}
        >
          <Coffee className="size-7" aria-hidden />
        </span>
        <h1 className="text-3xl font-bold text-balance">{business.name}</h1>
        <p className="text-lg opacity-90">
          {business.stamps_required} cafés achetés = {business.reward_label}
        </p>
      </header>
      <section className="flex-1 rounded-t-3xl bg-background px-6 pt-8 pb-10">
        <div className="mx-auto grid max-w-md gap-6">
          {business.suspended_at ? (
            <p className="text-center">La carte de fidélité de {business.name} est en pause.</p>
          ) : (
            <>
              <h2 className="text-xl font-bold">Crée ta carte de fidélité</h2>
              <JoinForm
                cafe={business.name}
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
