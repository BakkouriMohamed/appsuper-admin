"use server";

import { refresh } from "next/cache";
import { GENERIC_ERROR, toActionState, type ActionState } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";

// Les droits (staff du bon café) sont vérifiés dans les fonctions SQL.

type LoyaltyTarget = { clientId: string; cardCode?: string };

export async function addStamp(target: LoyaltyTarget): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_stamp", {
    p_client_id: target.clientId,
    p_card_code: target.cardCode,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return toActionState(data, "Café ajouté !");
}

export async function redeemReward(target: LoyaltyTarget): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("redeem_reward", {
    p_client_id: target.clientId,
    p_card_code: target.cardCode,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return toActionState(data, "Récompense utilisée. Le compteur repart à 0.");
}
