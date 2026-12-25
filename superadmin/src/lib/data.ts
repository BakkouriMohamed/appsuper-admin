import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** Tous les cafés avec leur activité. Appeler requireSuperAdmin() avant. */
export async function getCafes() {
  const { data, error } = await createAdminClient().rpc("business_overview");
  if (error) throw error;
  return data;
}
