import { createVerify, generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addMessage, patch, saveUrl, upsert } from "@/lib/wallet/google";
import { buildClass, buildObject } from "@/lib/wallet/pass";

const SITE = "https://comptoir.test";
const cafe = {
  name: "CHAMSS COFFEE",
  slug: "chamss-coffee",
  stamps_required: 8,
  reward_label: "1 café offert",
};
const client = { id: "c1", display_name: "Salma", stamps: 3 };
const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
});

describe("contenu de la carte", () => {
  it("montre les cafés et le code à scanner, sans afficher la fin secrète", () => {
    const pass = buildObject("33", cafe, client, "CHS-0012-K7Q2", SITE);
    expect(pass).toMatchObject({
      id: "33.c1",
      classId: buildClass("33", cafe, SITE).id,
      state: "ACTIVE",
      loyaltyPoints: { balance: { string: "3/8" } },
      heroImage: { sourceUri: { uri: `${SITE}/carte-image/chamss-coffee/3-8` } },
      barcode: { value: `${SITE}/c/CHS-0012-K7Q2`, alternateText: "CHS-0012" },
    });
    expect(pass.textModulesData[0].body).toBe("Encore 5 cafés avant : 1 café offert");
  });

  it("annonce la récompense, même si le gérant a baissé le nombre de cafés", () => {
    const pass = buildObject("33", { ...cafe, stamps_required: 2 }, client, "CHS-0012-K7Q2", SITE);
    expect(pass.loyaltyPoints.balance.string).toBe("2/2");
    expect(pass.textModulesData[0].body).toMatch(/^Prête : 1 café offert/);
  });

  it("éteint une carte désactivée", () => {
    const pass = buildObject("33", cafe, client, null, SITE);
    expect(pass.state).toBe("INACTIVE");
    expect(pass).not.toHaveProperty("barcode");
  });
});

describe("API Google Wallet", () => {
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  const calls = () =>
    fetchMock.mock.calls
      .filter(([url]) => !url.includes("oauth2"))
      .map(([url, i]) => [i.method, url.split("/v1/")[1]]);

  beforeEach(() => {
    vi.stubEnv("GOOGLE_WALLET_ISSUER_ID", "33");
    vi.stubEnv(
      "GOOGLE_WALLET_CREDENTIALS",
      JSON.stringify({ client_email: "robot@test.iam.gserviceaccount.com", private_key: privateKey }),
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });
  const answer = (status: number) =>
    fetchMock.mockImplementation(async (url, init) =>
      url.includes("oauth2")
        ? Response.json({ access_token: "jeton", expires_in: 3600 })
        : new Response("{}", { status: init.method === "POST" ? status : 200 }),
    );

  it("crée la carte, ou la met à jour si elle existe déjà", async () => {
    answer(200);
    await upsert("loyaltyObject", { id: "33.c1" });
    expect(calls()).toEqual([["POST", "loyaltyObject"]]);
    fetchMock.mockClear();
    answer(409);
    await upsert("loyaltyObject", { id: "33.c1" });
    expect(calls()).toEqual([
      ["POST", "loyaltyObject"],
      ["PATCH", "loyaltyObject/33.c1"],
    ]);
  });

  it("envoie le message avec une notification sur le téléphone", async () => {
    answer(200);
    await addMessage("33.c1", { id: "m1", header: "Offre thé", body: "Aujourd'hui" });
    expect(calls()).toEqual([["POST", "loyaltyObject/33.c1/addMessage"]]);
    const [, init] = fetchMock.mock.calls.at(-1)!;
    expect(JSON.parse(String(init.body)).message).toEqual({
      id: "m1",
      header: "Offre thé",
      body: "Aujourd'hui",
      messageType: "TEXT_AND_NOTIFY",
    });
  });

  it("signale un refus de Google", async () => {
    fetchMock.mockImplementation(async () => new Response("quota", { status: 429 }));
    await expect(patch("loyaltyObject", { id: "33.c1" })).rejects.toThrow(/429/);
  });

  it("signe un lien d'ajout court et vérifiable", () => {
    const url = saveUrl({ id: "33.c1", classId: "33.chamss-coffee" }, SITE);
    const [header, claims, signature] = url.replace("https://pay.google.com/gp/v/save/", "").split(".");
    expect(url.length).toBeLessThan(1800);
    expect(
      createVerify("RSA-SHA256").update(`${header}.${claims}`).verify(publicKey, signature, "base64url"),
    ).toBe(true);
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toMatchObject({
      aud: "google",
      typ: "savetowallet",
      payload: { loyaltyObjects: [{ id: "33.c1", classId: "33.chamss-coffee" }] },
    });
  });
});
