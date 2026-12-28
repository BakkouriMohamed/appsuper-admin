import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { birthdayMessage } from "@/config/birthday";
import { inBatches } from "@/lib/batches";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import { notifyWalletCard } from "@/lib/wallet";

/** Pourcentage de l'offre d'anniversaire encore valable aujourd'hui pour ce client, ou null. */
export async function getBirthdayPercent(supabase: SupabaseClient<Database>, clientId: string) {
  const { data, error } = await supabase
    .from("birthday_offers")
    .select("percent")
    .eq("client_id", clientId)
    .is("redeemed_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1)
    .maybeSingle();
  // La carte doit s'ouvrir au comptoir même si l'offre ne se charge pas.
  if (error) console.error(error);
  return data?.percent ?? null;
}

/**
 * Crée les offres du jour et prévient les clients. Lancée plusieurs fois chaque matin (vercel.json) :
 * un passage ne reprend que les clients qui n'ont pas encore reçu de notification.
 */
export async function sendBirthdayOffers() {
  const admin = createAdminClient();
  const { data: offers } = await admin.rpc("create_birthday_offers").throwOnError();
  let notified = 0;
  await inBatches(offers, async (offer) => {
    const message = {
      id: offer.offer_id,
      ...birthdayMessage(offer.business_name, offer.percent, offer.first_name),
    };
    const expiresAt = new Date(offer.expires_at);
    const pushed = await sendPush([offer.client_id], message, expiresAt);
    // Une seule notification par client : Google Wallet seulement si le navigateur n'a rien reçu.
    const reached =
      pushed.size > 0 ||
      (offer.wallet_object_id !== null &&
        (await notifyWalletCard(offer.wallet_object_id, message, expiresAt)));
    if (!reached) return;
    notified++;
    await admin
      .from("birthday_offers")
      .update({ notified_at: new Date().toISOString() })
      .eq("id", offer.offer_id)
      .throwOnError();
  });
  return { pending: offers.length, notified };
}
