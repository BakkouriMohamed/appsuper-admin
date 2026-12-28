"use server";

import { after } from "next/server";
import { GENERIC_ERROR, toActionState } from "@/lib/action-result";
import { requireStaff } from "@/lib/auth";
import { getBirthdayPercent } from "@/lib/birthday-offers";
import { parseCardCode } from "@/lib/card-code";
import { createClient } from "@/lib/supabase/server";
import { syncWalletCard } from "@/lib/wallet";

export type ScanResult = {
  ok: boolean;
  message: string;
  /** Absent si le code n'est pas une carte de ce café. */
  card?: {
    code: string;
    clientId: string;
    name: string;
    stamps: number;
    required: number;
    reward: string;
    /** Offre d'anniversaire valable aujourd'hui, ou null. */
    birthdayPercent: number | null;
  };
};

/** Carte scannée au comptoir : ajoute le café tout de suite. Le délai entre deux cafés est vérifié en SQL. */
export async function scanCard(scanned: string): Promise<ScanResult> {
  const { business } = await requireStaff();
  const code = parseCardCode(String(scanned));
  if (!code) return { ok: false, message: "Ce QR code n'est pas une carte de fidélité." };

  // La RLS ne montre que les cartes du café connecté.
  const supabase = await createClient();
  const { data: card, error } = await supabase
    .from("cards")
    .select("status, client:clients(id, display_name, stamps)")
    .eq("code", code)
    .maybeSingle();
  if (error) return { ok: false, message: GENERIC_ERROR };
  if (!card) return { ok: false, message: `Cette carte n'est pas de ${business.name}.` };
  if (card.status === "disabled") {
    return { ok: false, message: "Cette carte est désactivée. Le client a une carte plus récente." };
  }
  if (!card.client) return { ok: false, message: "Cette carte n'a pas encore de client." };

  const { client } = card;
  const [{ data, error: stampError }, birthdayPercent] = await Promise.all([
    supabase.rpc("add_stamp", { p_client_id: client.id, p_card_code: code }),
    getBirthdayPercent(supabase, client.id),
  ]);
  if (stampError) return { ok: false, message: GENERIC_ERROR };
  const result = toActionState(data, "Café ajouté !");
  if (result.ok) after(() => syncWalletCard(client.id, { notify: true }));
  return {
    ...result,
    card: {
      code,
      clientId: client.id,
      name: client.display_name,
      stamps: result.ok ? (data as { stamps: number }).stamps : client.stamps,
      required: business.stamps_required,
      reward: business.reward_label,
      birthdayPercent,
    },
  };
}
