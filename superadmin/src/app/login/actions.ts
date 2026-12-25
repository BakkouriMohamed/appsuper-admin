"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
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

  const { data: isSuperAdmin } = await supabase.rpc("is_super_admin");
  if (!isSuperAdmin) {
    await supabase.auth.signOut({ scope: "local" });
    return { ok: false, message: "Ce compte n'a pas accès à cet espace." };
  }
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
