"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { normalizePhone } from "@/lib/phone";
import { rememberCard } from "@/lib/public-card";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  first_name: z.string().trim().min(1, "Écris ton prénom.").max(60, "Le prénom est trop long."),
  phone: z.string().transform((value, context) => {
    const phone = normalizePhone(value);
    if (phone) return phone;
    context.addIssue({ code: "custom", message: "Vérifie ton numéro, par exemple 06 12 34 56 78." });
    return z.NEVER;
  }),
  consent: z.literal("on", "Coche la case pour créer ta carte."),
});

const REFUSED: Record<string, string> = {
  phone_used: "Ce numéro a déjà une carte. Demande au comptoir de te la montrer : tes cafés sont gardés.",
  busy: "Beaucoup d'inscriptions en ce moment. Réessaie dans quelques minutes.",
  suspended: "La carte de fidélité de ce café est en pause.",
};

/** Formulaire public : crée le client et sa carte, puis ouvre la carte. */
export async function joinCafe(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const { data, error } = await createAdminClient().rpc("register_client", {
    p_slug: slug,
    p_first_name: parsed.data.first_name,
    p_phone: parsed.data.phone,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const result = data as { ok: true; code: string } | { ok: false; reason: string };
  if (!result.ok) return { ok: false, message: REFUSED[result.reason] ?? GENERIC_ERROR };

  await rememberCard(slug, result.code);
  redirect(`/c/${result.code}`);
}
