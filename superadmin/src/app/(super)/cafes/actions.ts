"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { GENERIC_ERROR, type ActionState } from "@/lib/action-result";
import { requireSuperAdmin } from "@/lib/auth";
import { slugify } from "@/lib/cafe";
import { createAdminClient } from "@/lib/supabase/admin";

const accountSchema = z.object({
  email: z.email("L'email du gérant n'est pas valide.").trim().toLowerCase(),
  password: z.string().min(8, "Le mot de passe doit avoir au moins 8 caractères.").max(72),
});

const cafeSchema = accountSchema.extend({
  name: z.string().trim().min(1, "Écris le nom du café.").max(80, "Le nom est trop long."),
  card_prefix: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,5}$/, "Le préfixe des cartes doit avoir 2 à 5 lettres, sans accent."),
  stamps_required: z.coerce
    .number()
    .int()
    .min(1, "Il faut au moins 1 café.")
    .max(50, "Le maximum est de 50 cafés."),
  reward_label: z.string().trim().min(1, "Écris la récompense.").max(80, "La récompense est trop longue."),
});

/** Crée le compte de connexion d'un gérant. */
async function createAccount(email: string, password: string) {
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (!error) return { ok: true as const, userId: data.user.id };
  return {
    ok: false as const,
    message: error.code === "email_exists" ? "Un compte existe déjà avec cet email." : GENERIC_ERROR,
  };
}

export type CreateCafeState =
  | { ok: false; message: string }
  | { ok: true; id: string; name: string; email: string; password: string }
  | null;

export async function createCafe(_: CreateCafeState, formData: FormData): Promise<CreateCafeState> {
  await requireSuperAdmin();
  const parsed = cafeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { name, card_prefix, stamps_required, reward_label, email, password } = parsed.data;

  const account = await createAccount(email, password);
  if (!account.ok) return account;

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("create_business", {
    p_name: name,
    p_slug: slugify(name),
    p_card_prefix: card_prefix,
    p_stamps_required: stamps_required,
    p_reward_label: reward_label,
    p_owner_id: account.userId,
    p_owner_email: email,
  });
  const result = data as { ok: boolean; id: string } | null;
  if (error || !result?.ok) {
    // Le café n'existe pas : le compte créé juste au-dessus ne sert à rien.
    await admin.auth.admin.deleteUser(account.userId);
    return {
      ok: false,
      message: error ? GENERIC_ERROR : `Le préfixe ${card_prefix} est déjà pris. Choisis-en un autre.`,
    };
  }
  return { ok: true, id: result.id, name, email, password };
}

export async function addOwner(cafeId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  await requireSuperAdmin();
  const parsed = accountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { email, password } = parsed.data;

  const account = await createAccount(email, password);
  if (!account.ok) return account;
  const admin = createAdminClient();
  const { error } = await admin
    .from("staff")
    .insert({ user_id: account.userId, business_id: cafeId, role: "owner", email });
  if (error) {
    await admin.auth.admin.deleteUser(account.userId);
    return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  return { ok: true, message: `Gérant ajouté. Email : ${email}. Mot de passe : ${password}` };
}

export async function resetOwnerPassword(
  target: { cafeId: string; userId: string },
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperAdmin();
  const password = accountSchema.shape.password.safeParse(formData.get("password"));
  if (!password.success) return { ok: false, message: password.error.issues[0].message };

  const admin = createAdminClient();
  const { data: owner } = await admin
    .from("staff")
    .select("email")
    .eq("user_id", target.userId)
    .eq("business_id", target.cafeId)
    .eq("role", "owner")
    .maybeSingle();
  if (!owner) return { ok: false, message: GENERIC_ERROR };
  const { error } = await admin.auth.admin.updateUserById(target.userId, { password: password.data });
  if (error) return { ok: false, message: GENERIC_ERROR };
  return { ok: true, message: `Nouveau mot de passe pour ${owner.email} : ${password.data}` };
}

export async function setSuspended(cafeId: string, suspended: boolean): Promise<ActionState> {
  await requireSuperAdmin();
  const { error } = await createAdminClient()
    .from("businesses")
    .update({ suspended_at: suspended ? new Date().toISOString() : null })
    .eq("id", cafeId);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return {
    ok: true,
    message: suspended ? "Café suspendu. Ses données sont gardées." : "Café réactivé.",
  };
}
