"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { formatDiscount } from "@/config/birthday";
import { GENERIC_ERROR, toActionState, type ActionState } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { syncWalletCard } from "@/lib/wallet";

// Les droits (staff du bon café) sont vérifiés dans les fonctions SQL.

type LoyaltyTarget = { clientId: string; cardCode?: string };

export async function addStamp(target: LoyaltyTarget): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_stamp", {
    p_client_id: target.clientId,
    p_card_code: target.cardCode,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const result = toActionState(data, "Café ajouté !");
  if (result.ok) after(() => syncWalletCard(target.clientId, { notify: true }));
  refresh();
  return result;
}

export async function redeemReward(target: LoyaltyTarget): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("redeem_reward", {
    p_client_id: target.clientId,
    p_card_code: target.cardCode,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const result = toActionState(data, "Récompense utilisée. Le compteur repart à 0.");
  if (result.ok) after(() => syncWalletCard(target.clientId, { notify: true }));
  refresh();
  return result;
}

/** L'équipe applique la remise à la caisse. Le compteur de cafés ne change pas. */
export async function redeemBirthdayOffer(target: LoyaltyTarget): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("redeem_birthday_offer", {
    p_client_id: target.clientId,
    p_card_code: target.cardCode,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const { percent } = data as { percent?: number };
  refresh();
  return toActionState(data, `Offre validée : applique ${formatDiscount(percent ?? 0)} sur une boisson.`);
}
