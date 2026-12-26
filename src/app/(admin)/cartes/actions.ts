"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { GENERIC_ERROR, toActionState, type ActionState } from "@/lib/action-result";
import { requireOwner } from "@/lib/auth";
import { plural } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { syncWalletCard } from "@/lib/wallet";

const countSchema = z.coerce.number().int().min(1).max(500);

export async function generateCards(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const count = countSchema.safeParse(formData.get("count"));
  if (!count.success) return { ok: false, message: "Choisis un nombre entre 1 et 500." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("generate_cards", { p_count: count.data });
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: `${plural(count.data, "carte créée", "cartes créées")}.` };
}

export async function disableCard(code: string): Promise<ActionState> {
  await requireOwner();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("disable_card", { p_code: code });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const result = toActionState(data, "Carte désactivée.");
  if (result.ok) {
    const { data: card } = await supabase.from("cards").select("client_id").eq("code", code).maybeSingle();
    const clientId = card?.client_id;
    if (clientId) after(() => syncWalletCard(clientId));
  }
  refresh();
  return result;
}
