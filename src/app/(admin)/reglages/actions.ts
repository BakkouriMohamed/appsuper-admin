"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { requireOwner, requireStaff } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { syncBusinessCards } from "@/lib/wallet";
import { colorProblem, defaultColors, sameColors, toCustomColors } from "@/config/card-colors";
import { CARD_DESIGN_IDS } from "@/config/card-designs";
import { DEFAULT_SUGGESTIONS } from "@/config/suggestions";

const settingsSchema = z.object({
  name: z.string().trim().min(1, "Écris le nom du café.").max(80, "Le nom est trop long."),
  stamps_required: z.coerce
    .number()
    .int()
    .min(1, "Il faut au moins 1 café.")
    .max(50, "Le maximum est de 50 cafés."),
  reward_label: z.string().trim().min(1, "Écris la récompense.").max(80, "La récompense est trop longue."),
  stamp_cooldown_minutes: z.coerce
    .number()
    .int()
    .min(0, "Le délai ne peut pas être négatif.")
    .max(1440, "Le délai maximum est de 1440 minutes (24 h)."),
});

export async function updateSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("businesses").update(parsed.data).eq("id", business.id);
  if (error) return { ok: false, message: GENERIC_ERROR };
  after(() => syncBusinessCards(business.id));
  refresh();
  return { ok: true, message: "Réglages enregistrés." };
}

const birthdaySettingsSchema = z.object({
  birthday_enabled: z.literal("on").optional().transform(Boolean),
  birthday_percent: z.coerce
    .number("Écris un pourcentage.")
    .int("Écris un nombre entier.")
    .min(1, "La remise minimum est de 1 %.")
    .max(100, "La remise maximum est de 100 %."),
});

export async function updateBirthdaySettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const parsed = birthdaySettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("businesses").update(parsed.data).eq("id", business.id);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return {
    ok: true,
    message: parsed.data.birthday_enabled ? "Offre d'anniversaire activée." : "Offre d'anniversaire coupée.",
  };
}

const cardDesignSchema = z.object({ card_design: z.enum(CARD_DESIGN_IDS, "Choisis une carte.") });

export async function updateCardDesign(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const parsed = cardDesignSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("businesses").update(parsed.data).eq("id", business.id);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: "Carte enregistrée. Tes clients la voient dès maintenant." };
}

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i, "Une couleur n'est pas valide.");
const cardColorsSchema = z.object({
  design: z.enum(CARD_DESIGN_IDS, "Choisis une carte."),
  colors: z.object({ card: hexColor, text: hexColor, coffee: hexColor, detail: hexColor }),
});

/** Change les couleurs d'un seul dessin ; les autres gardent les leurs. */
export async function updateCardColors(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const { design: id, ...values } = Object.fromEntries(formData);
  const parsed = cardColorsSchema.safeParse({ design: id, colors: values });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { design, colors } = parsed.data;
  const problem = colorProblem(design, colors);
  if (problem) return { ok: false, message: problem };

  const card_colors = toCustomColors(business.card_colors);
  if (sameColors(colors, defaultColors(design))) delete card_colors[design];
  else card_colors[design] = colors;
  const supabase = await createClient();
  const { error } = await supabase.from("businesses").update({ card_colors }).eq("id", business.id);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: "Couleurs enregistrées." };
}

const staffSchema = z.object({
  email: z.email("L'email n'est pas valide."),
  password: z.string().min(8, "Le mot de passe doit avoir au moins 8 caractères.").max(72),
  role: z.enum(["owner", "staff"]),
});

export async function addStaff(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireOwner();
  const parsed = staffSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { email, password, role } = parsed.data;

  // Créer un compte demande la clé service role : le rôle owner est vérifié juste au-dessus.
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    return {
      ok: false,
      message: error.code === "email_exists" ? "Un compte existe déjà avec cet email." : GENERIC_ERROR,
    };
  }
  const { error: staffError } = await admin
    .from("staff")
    .insert({ user_id: data.user.id, business_id: business.id, role, email });
  if (staffError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  return { ok: true, message: `${email} peut maintenant se connecter.` };
}

export async function removeStaff(userId: string): Promise<ActionState> {
  const owner = await requireOwner();
  if (userId === owner.userId) return { ok: false, message: "Tu ne peux pas supprimer ton propre compte." };

  // La RLS ne montre que l'équipe du café : on ne peut pas viser le compte d'un autre café.
  const supabase = await createClient();
  const { data: member } = await supabase.from("staff").select("user_id").eq("user_id", userId).maybeSingle();
  if (!member) return { ok: false, message: GENERIC_ERROR };

  // Supprime aussi la ligne staff (on delete cascade). L'historique des visites est gardé.
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: "Accès supprimé." };
}

const suggestionSchema = z
  .object({
    title: z.string().trim().max(60, "Un titre est trop long."),
    body: z.string().trim().max(300, "Un message est trop long."),
  })
  .refine(({ title, body }) => Boolean(title) === Boolean(body), {
    message: "Chaque suggestion a besoin d'un titre et d'un message. Vide les deux pour la cacher.",
  });

/** Ouvert à toute l'équipe : la barista prépare les textes, le gérant envoie. */
export async function updateSuggestions(_: ActionState, formData: FormData): Promise<ActionState> {
  const { business } = await requireStaff();
  const titles = formData.getAll("title");
  const bodies = formData.getAll("body");
  const parsed = z
    .array(suggestionSchema)
    .length(DEFAULT_SUGGESTIONS.length)
    .safeParse(titles.map((title, index) => ({ title, body: bodies[index] })));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase
    .from("message_suggestions")
    .upsert(parsed.data.map((row, index) => ({ ...row, business_id: business.id, position: index + 1 })));
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: "Suggestions enregistrées." };
}
