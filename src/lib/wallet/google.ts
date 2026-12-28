import "server-only";
import { createSign } from "node:crypto";

/** Accès à l'API Google Wallet avec un compte de service. Tout est désactivé si les 2 variables manquent. */

const API = "https://walletobjects.googleapis.com/walletobjects/v1";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/wallet_object.issuer";
const TIMEOUT_MS = 10_000;

type Config = { issuerId: string; clientEmail: string; privateKey: string };

export function walletConfig(): Config | null {
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim();
  const credentials = process.env.GOOGLE_WALLET_CREDENTIALS;
  if (!issuerId || !credentials) return null;
  const { client_email, private_key } = JSON.parse(credentials);
  return { issuerId, clientEmail: client_email, privateKey: private_key };
}

function requireConfig(): Config {
  const config = walletConfig();
  if (!config) throw new Error("Google Wallet n'est pas configuré (voir README).");
  return config;
}

export function signJwt(claims: Record<string, unknown>, privateKey: string): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const content = `${encode({ alg: "RS256", typ: "JWT" })}.${encode(claims)}`;
  return `${content}.${createSign("RSA-SHA256").update(content).sign(privateKey, "base64url")}`;
}

let cachedToken: { value: string; expiresAt: number } | undefined;

async function accessToken({ clientEmail, privateKey }: Config): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const assertion = signJwt(
    { iss: clientEmail, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 },
    privateKey,
  );
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Google OAuth ${response.status} : ${await response.text()}`);
  const { access_token, expires_in } = await response.json();
  // Renouvelé une minute avant la fin.
  cachedToken = { value: access_token, expiresAt: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

type Resource = "loyaltyClass" | "loyaltyObject";
type Body = Record<string, unknown> & { id: string };

async function request(method: "POST" | "PATCH", path: string, body: unknown): Promise<Response> {
  return fetch(`${API}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${await accessToken(requireConfig())}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function assertOk(response: Response) {
  if (!response.ok) throw new Error(`Google Wallet ${response.status} : ${await response.text()}`);
}

/** Crée la ressource, ou la met à jour si elle existe déjà. */
export async function upsert(resource: Resource, body: Body) {
  const created = await request("POST", resource, body);
  if (created.status !== 409) return assertOk(created);
  await patch(resource, body);
}

export async function patch(resource: Resource, body: Body) {
  await assertOk(await request("PATCH", `${resource}/${body.id}`, body));
}

/** Message au dos de la carte, avec une notification sur le téléphone (3 par carte et par 24 h au maximum). */
export async function addMessage(
  objectId: string,
  message: { id: string; header: string; body: string; displayInterval?: { end: { date: string } } },
) {
  await assertOk(
    await request("POST", `loyaltyObject/${objectId}/addMessage`, {
      message: { ...message, messageType: "TEXT_AND_NOTIFY" },
    }),
  );
}

/** Lien « Ajouter à Google Wallet » pour une carte déjà créée chez Google. */
export function saveUrl(object: { id: string; classId: string }, origin: string): string {
  const { clientEmail, privateKey } = requireConfig();
  const token = signJwt(
    {
      iss: clientEmail,
      aud: "google",
      typ: "savetowallet",
      iat: Math.floor(Date.now() / 1000),
      origins: [origin],
      payload: { loyaltyObjects: [object] },
    },
    privateKey,
  );
  return `https://pay.google.com/gp/v/save/${token}`;
}
