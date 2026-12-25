import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Membre du staff connecté avec son café, ou null. */
export const getStaff = cache(async () => {
  const supabase = await createClient();
  // getClaims vérifie la signature du jeton sur place : getUser ferait un aller-retour de plus à chaque clic.
  const { data: session } = await supabase.auth.getClaims();
  const userId = session?.claims.sub;
  if (!userId) return null;

  const { data, error } = await supabase
    .from("staff")
    .select("user_id, role, email, business:businesses!inner(*)")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { userId: data.user_id, email: data.email, isOwner: data.role === "owner", business: data.business };
});

export async function requireStaff() {
  const staff = await getStaff();
  if (!staff) redirect("/login");
  return staff;
}

export async function requireOwner() {
  const staff = await requireStaff();
  if (!staff.isOwner) redirect("/dashboard");
  return staff;
}
