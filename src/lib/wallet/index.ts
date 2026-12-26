import "server-only";
import { siteUrl } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { addMessage, patch, saveUrl, upsert, walletConfig } from "./google";
import { buildClass, buildObject, objectId } from "./pass";

// Appels faits par le serveur, après vérification des droits dans les actions ou les fonctions SQL.

const CLIENT_COLUMNS =
  "id, display_name, stamps, wallet_object_id, business:businesses!inner(name, slug, stamps_required, reward_label, suspended_at), cards(code, status)";
const PARALLEL_REQUESTS = 10;

export const isWalletEnabled = () => walletConfig() !== null;

async function inBatches<T>(items: T[], run: (item: T) => Promise<unknown>) {
  const results: PromiseSettledResult<unknown>[] = [];
  for (let i = 0; i < items.length; i += PARALLEL_REQUESTS) {
    results.push(...(await Promise.allSettled(items.slice(i, i + PARALLEL_REQUESTS).map(run))));
  }
  for (const result of results) if (result.status === "rejected") console.error(result.reason);
  return results.filter((result) => result.status === "fulfilled").length;
}

async function getClient(clientId: string) {
  const { data, error } = await createAdminClient()
    .from("clients")
    .select(CLIENT_COLUMNS)
    .eq("id", clientId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { ...data, code: data.cards.find((card) => card.status === "active")?.code ?? null };
}

/** Prépare la carte chez Google et renvoie le lien d'ajout, ou null si la carte ne peut pas être ajoutée. */
export async function createSaveUrl(code: string): Promise<string | null> {
  const config = walletConfig();
  if (!config) return null;
  const admin = createAdminClient();
  const { data: card, error } = await admin
    .from("cards")
    .select("client_id")
    .eq("code", code)
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  const client = card?.client_id ? await getClient(card.client_id) : null;
  if (!client || client.business.suspended_at) return null;

  const object = buildObject(config.issuerId, client.business, client, client.code, siteUrl());
  await upsert("loyaltyClass", buildClass(config.issuerId, client.business, siteUrl()));
  await upsert("loyaltyObject", object);
  const { error: updateError } = await admin
    .from("clients")
    .update({ wallet_object_id: object.id })
    .eq("id", client.id);
  if (updateError) throw updateError;
  return saveUrl({ id: object.id, classId: object.classId }, siteUrl());
}

/** Remet la carte Wallet d'un client à jour. Une erreur chez Google ne bloque jamais le comptoir. */
export async function syncWalletCard(clientId: string, { notify = false } = {}) {
  try {
    const config = walletConfig();
    if (!config) return;
    const client = await getClient(clientId);
    if (!client?.wallet_object_id) return;
    const object = buildObject(config.issuerId, client.business, client, client.code, siteUrl());
    if (notify) {
      try {
        return await patch("loyaltyObject", { ...object, notifyPreference: "NOTIFY_ON_UPDATE" });
      } catch (error) {
        // Limite de 3 notifications par jour atteinte, par exemple : on met à jour la carte sans prévenir.
        console.error(error);
      }
    }
    await patch("loyaltyObject", object);
  } catch (error) {
    console.error(error);
  }
}

/** Clients du café qui ont ouvert « Ajouter à Google Wallet ». */
async function getWalletClientIds(businessId: string) {
  const admin = createAdminClient();
  const ids: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin
      .from("clients")
      .select("id")
      .eq("business_id", businessId)
      .not("wallet_object_id", "is", null)
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    ids.push(...data.map((client) => client.id));
    if (data.length < 1000) return ids;
  }
}

/** Après un changement de nom ou de récompense : met à jour toutes les cartes du café. */
export async function syncBusinessCards(businessId: string) {
  try {
    const config = walletConfig();
    if (!config) return;
    const clientIds = await getWalletClientIds(businessId);
    if (clientIds.length === 0) return;
    const { data: business, error } = await createAdminClient()
      .from("businesses")
      .select("name, slug, stamps_required, reward_label")
      .eq("id", businessId)
      .single();
    if (error) throw error;
    await patch("loyaltyClass", buildClass(config.issuerId, business, siteUrl()));
    await inBatches(clientIds, (id) => syncWalletCard(id));
  } catch (error) {
    console.error(error);
  }
}

export type WalletNotification = {
  id: string;
  businessId: string;
  clientIds: string[];
  title: string;
  body: string;
};

/** Envoie un message sur les cartes Wallet. `draft` : aucun de ces clients n'a de carte Wallet. */
export async function sendNotification(notification: WalletNotification) {
  const config = walletConfig();
  if (!config) return { status: "draft" as const, sent: 0 };
  const targets = new Set(notification.clientIds);
  const clientIds = (await getWalletClientIds(notification.businessId)).filter((id) => targets.has(id));
  if (clientIds.length === 0) return { status: "draft" as const, sent: 0 };
  const sent = await inBatches(clientIds, (id) =>
    addMessage(objectId(config.issuerId, id), {
      id: notification.id,
      header: notification.title,
      body: notification.body,
    }),
  );
  return { status: sent > 0 ? ("sent" as const) : ("failed" as const), sent };
}
