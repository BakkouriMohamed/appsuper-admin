import "server-only";
import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push";
import { inBatches } from "@/lib/batches";
import { siteUrl } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PushSubscriptionInput } from "./subscription";

// Notifications du navigateur (Web Push), sans Google Wallet ni application.

const MAX_DEVICES = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

type Keys = { publicKey: string; privateKey: string };
let cachedKeys: Keys | undefined;

async function getKeys(): Promise<Keys> {
  if (cachedKeys) return cachedKeys;
  const admin = createAdminClient();
  const read = () => admin.from("push_keys").select("public_key, private_key").maybeSingle().throwOnError();
  let { data } = await read();
  if (!data) {
    const keys = generateVAPIDKeys();
    // Deux serveurs peuvent démarrer ensemble : seul le premier écrit, puis tous relisent la même clé.
    await admin
      .from("push_keys")
      .upsert(
        { id: true, public_key: keys.publicKey, private_key: keys.privateKey },
        { ignoreDuplicates: true },
      )
      .throwOnError();
    ({ data } = await read());
  }
  if (!data) throw new Error("Clés de notification introuvables.");
  cachedKeys = { publicKey: data.public_key, privateKey: data.private_key };
  return cachedKeys;
}

export const getPushPublicKey = async () => (await getKeys()).publicKey;

export async function isSubscribed(clientId: string, endpoint: string) {
  const { data } = await createAdminClient()
    .from("push_subscriptions")
    .select("client_id")
    .eq("client_id", clientId)
    .eq("endpoint", endpoint)
    .maybeSingle()
    .throwOnError();
  return data !== null;
}

export async function saveSubscription(clientId: string, { endpoint, keys }: PushSubscriptionInput) {
  const admin = createAdminClient();
  await admin
    .from("push_subscriptions")
    .upsert({ client_id: clientId, endpoint, ...keys, created_at: new Date().toISOString() })
    .throwOnError();
  // Garde les derniers appareils seulement.
  const { data } = await admin
    .from("push_subscriptions")
    .select("endpoint")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
    .throwOnError();
  for (const old of data.slice(MAX_DEVICES)) await removeSubscription(clientId, old.endpoint);
}

export async function removeSubscription(clientId: string, endpoint: string) {
  await createAdminClient()
    .from("push_subscriptions")
    .delete()
    .eq("client_id", clientId)
    .eq("endpoint", endpoint)
    .throwOnError();
}

/** Première notification, juste après l'activation : le client voit que ça marche. */
export const sendWelcome = (clientId: string, cafe: string) =>
  sendPush([clientId], {
    id: "bienvenue",
    title: `Bienvenue chez ${cafe} !`,
    body: "Ta carte de fidélité est prête. Tu recevras nos offres ici.",
  });

export type PushMessage = { id: string; title: string; body: string };

/**
 * Envoie la notification sur les appareils abonnés et renvoie les clients prévenus.
 * Un téléphone éteint jusqu'à `expiresAt` ne la reçoit pas : une offre du jour n'a plus de sens le lendemain.
 */
export async function sendPush(
  clientIds: string[],
  message: PushMessage,
  expiresAt = new Date(Date.now() + DAY_MS),
): Promise<Set<string>> {
  try {
    const devices = await readDevices(clientIds);
    if (devices.length === 0) return new Set();
    const { publicKey, privateKey } = await getKeys();
    const sent = await inBatches(devices, async (device) => {
      try {
        await sendNotification(
          { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } },
          JSON.stringify({ ...message, url: `/c/${device.code}` }),
          {
            TTL: Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)),
            urgency: "high",
            timeout: 10_000,
            // Les services de notification exigent une adresse https.
            vapidDetails: { subject: siteUrl().replace(/^http:/, "https:"), publicKey, privateKey },
          },
        );
      } catch (error) {
        // 404 ou 410 : le client a coupé les notifications ou changé de téléphone.
        if (error instanceof WebPushError && [404, 410].includes(error.statusCode)) {
          await removeSubscription(device.client_id, device.endpoint);
        }
        throw error;
      }
    });
    return new Set(sent.map((device) => device.client_id));
  } catch (error) {
    // Le message est déjà sur la carte web : une panne ici ne l'annule pas.
    console.error(error);
    return new Set();
  }
}

type Device = { client_id: string; endpoint: string; p256dh: string; auth: string; code: string };

async function readDevices(clientIds: string[]): Promise<Device[]> {
  const admin = createAdminClient();
  const devices: Device[] = [];
  // 100 clients par requête : la liste passe dans l'adresse, et la réponse reste sous 1000 lignes.
  for (let i = 0; i < clientIds.length; i += 100) {
    const { data } = await admin
      .from("push_subscriptions")
      .select("client_id, endpoint, p256dh, auth, client:clients!inner(cards!inner(code))")
      .in("client_id", clientIds.slice(i, i + 100))
      .eq("client.cards.status", "active")
      .throwOnError();
    devices.push(...data.map(({ client, ...device }) => ({ ...device, code: client.cards[0].code })));
  }
  return devices;
}
