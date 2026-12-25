"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-result";
import { safeRedirectPath } from "@/lib/redirect";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "invalid_credentials" || error.code === "validation_failed"
          ? "Email ou mot de passe incorrect."
          : "Connexion impossible pour le moment. Réessaie.",
    };
  }

  const { data: staff } = await supabase
    .from("staff")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!staff) {
    await supabase.auth.signOut({ scope: "local" });
    // La RLS cache aussi l'équipe d'un café suspendu : on vérifie côté serveur pour donner la vraie raison.
    const { data: suspended } = await createAdminClient()
      .from("staff")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();
    return {
      ok: false,
      message: suspended
        ? "L'accès de ce café est suspendu. Contacte Comptoir."
        : "Ce compte n'est lié à aucun café.",
    };
  }
  redirect(safeRedirectPath(formData.get("next")));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
