"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-result";
import { safeRedirectPath } from "@/lib/redirect";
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
    return { ok: false, message: "Ce compte n'est lié à aucun café." };
  }
  redirect(safeRedirectPath(formData.get("next")));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
