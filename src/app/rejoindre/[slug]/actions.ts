"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { birthdaySchema } from "@/lib/birthday";
import { normalizePhone } from "@/lib/phone";
import { rememberCard } from "@/lib/public-card";
import { saveSubscription, sendWelcome } from "@/lib/push";
import { subscriptionSchema } from "@/lib/push/subscription";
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

/** Le client a coché la case et autorisé les notifications. Une erreur ici ne bloque jamais l'inscription. */
async function activateNotifications(code: string, json: FormDataEntryValue | null) {
  if (typeof json !== "string") return;
  try {
    const subscription = subscriptionSchema.parse(JSON.parse(json));
    const { data: card } = await createAdminClient()
      .from("cards")
      .select("client_id, business:businesses!inner(name)")
      .eq("code", code)
      .single()
      .throwOnError();
    const clientId = card.client_id;
    if (!clientId) return;
    await saveSubscription(clientId, subscription);
    after(() => sendWelcome(clientId, card.business.name));
  } catch (error) {
    console.error(error);
  }
}

/** Formulaire public : crée le client et sa carte, puis ouvre la carte. */
export async function joinCafe(slug: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const values = Object.fromEntries(formData);
  const parsed = schema.safeParse(values);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const birthday = birthdaySchema.safeParse(values);
  if (!birthday.success) return { ok: false, message: birthday.error.issues[0].message };
  // Le champ n'est pas dans le formulaire si le café a coupé l'offre d'anniversaire.
  if ("birthday_day" in values && !birthday.data) {
    return { ok: false, message: "Choisis le jour et le mois de ton anniversaire." };
  }

  const { data, error } = await createAdminClient().rpc("register_client", {
    p_slug: slug,
    p_first_name: parsed.data.first_name,
    p_phone: parsed.data.phone,
    p_birthday: birthday.data,
  });
  if (error) return { ok: false, message: GENERIC_ERROR };
  const result = data as { ok: true; code: string } | { ok: false; reason: string };
  if (!result.ok) return { ok: false, message: REFUSED[result.reason] ?? GENERIC_ERROR };

  await activateNotifications(result.code, formData.get("push"));
  await rememberCard(slug, result.code);
  redirect(`/c/${result.code}`);
}
