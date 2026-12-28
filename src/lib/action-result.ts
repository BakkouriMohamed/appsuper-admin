import { formatTime } from "@/lib/format";
import type { Json } from "@/lib/supabase/database.types";

/** Résultat affiché après un bouton ou un formulaire. */
export type ActionState = { ok: boolean; message: string } | null;

const REASONS: Record<string, string> = {
  forbidden: "Tu n'as pas le droit de faire cette action.",
  unknown: "Ce code de carte n'existe pas dans ton café.",
  card_inactive: "Cette carte n'est plus active.",
  reward_ready: "La récompense est prête : utilise-la avant d'ajouter un café.",
  not_enough_stamps: "Il n'y a pas encore assez de cafés pour la récompense.",
  no_birthday_offer: "Ce client n'a pas d'offre d'anniversaire aujourd'hui.",
  birthday_offer_used: "L'offre d'anniversaire a déjà été utilisée.",
  same_card: "C'est déjà la carte de ce client.",
  card_used: "Cette carte est déjà utilisée ou désactivée. Prends-en une autre.",
};

export const GENERIC_ERROR = "Une erreur est survenue. Réessaie.";

/** Traduit la réponse JSON d'une fonction SQL en message pour le staff. */
export function toActionState(data: Json, success: string): NonNullable<ActionState> {
  const result = data as { ok: boolean; reason?: string; available_at?: string };
  if (result.ok) return { ok: true, message: success };
  if (result.reason === "cooldown" && result.available_at) {
    return {
      ok: false,
      message: `Un café vient d'être ajouté. Prochain café possible à ${formatTime(result.available_at)}.`,
    };
  }
  return { ok: false, message: REASONS[result.reason ?? ""] ?? GENERIC_ERROR };
}
