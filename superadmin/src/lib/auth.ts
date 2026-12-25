import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Super-admin connecté, ou null. */
export const getSuperAdmin = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.rpc("is_super_admin");
  if (error) throw error;
  return data ? { userId: user.id, email: user.email ?? "" } : null;
});

/**
 * À appeler en premier dans chaque page et chaque action : ce site lit et écrit avec la clé
 * service role, donc rien d'autre ne protège les données.
 */
export async function requireSuperAdmin() {
  const superAdmin = await getSuperAdmin();
  if (!superAdmin) redirect("/login");
  return superAdmin;
}
