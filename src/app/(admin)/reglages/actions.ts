"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { requireOwner } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { syncBusinessCards } from "@/lib/wallet";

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
