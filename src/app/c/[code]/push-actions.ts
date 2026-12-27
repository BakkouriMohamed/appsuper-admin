"use server";

import { endpointSchema, subscriptionSchema } from "@/lib/push/subscription";
import { isSubscribed, removeSubscription, saveSubscription, sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";

// Le code secret de la carte sert de preuve : seul le client le connaît.
async function findClient(code: string) {
  const { data, error } = await createAdminClient()
    .from("cards")
    .select("client_id, business:businesses!inner(name)")
    .eq("code", String(code))
    .eq("status", "active")
    .is("business.suspended_at", null)
    .maybeSingle();
  if (error) throw error;
  return data?.client_id ? { id: data.client_id, cafe: data.business.name } : null;
}

export async function getPushState(code: string, endpoint: string): Promise<boolean> {
  const client = await findClient(code);
  const parsed = endpointSchema.safeParse(endpoint);
  return client !== null && parsed.success && isSubscribed(client.id, parsed.data);
}

/** Active les notifications et envoie tout de suite la première, pour que le client voie que ça marche. */
export async function subscribeToPush(code: string, subscription: unknown): Promise<boolean> {
  const client = await findClient(code);
  const parsed = subscriptionSchema.safeParse(subscription);
  if (!client || !parsed.success) return false;
  await saveSubscription(client.id, parsed.data);
  await sendPush([client.id], {
    id: "bienvenue",
    title: `Bienvenue chez ${client.cafe} !`,
    body: "Ta carte de fidélité est prête. Tu recevras nos offres ici.",
  });
  return true;
}

export async function unsubscribeFromPush(code: string, endpoint: string): Promise<boolean> {
  const client = await findClient(code);
  const parsed = endpointSchema.safeParse(endpoint);
  if (!client || !parsed.success) return false;
  await removeSubscription(client.id, parsed.data);
  return true;
}
