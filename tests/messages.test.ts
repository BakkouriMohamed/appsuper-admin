import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SUGGESTIONS } from "@/config/suggestions";
import { mergeSuggestions } from "@/lib/suggestions";
import { createTestDb } from "./db";

type Db = Awaited<ReturnType<typeof createTestDb>>;
let t: Db;
let cafe: string;
let barista: string;
let stranger: string;

beforeEach(async () => {
  t = await createTestDb();
  cafe = await t.createBusiness("AAA");
  barista = await t.createStaff(cafe, "staff");
  stranger = await t.createStaff(await t.createBusiness("BBB"), "owner");
});

const save = (uid: string, title: string, body: string) =>
  t.as(
    "authenticated",
    uid,
    `insert into message_suggestions (business_id, position, title, body) values ($1, 1, $2, $3)
     on conflict (business_id, position) do update set title = excluded.title, body = excluded.body`,
    [cafe, title, body],
  );

describe("suggestions de messages", () => {
  it("la barista peut les modifier, pas un autre café", async () => {
    await save(barista, "Promo", "-20 %");
    await save(barista, "Promo du jour", "-30 %");
    const read = (uid: string) => t.as("authenticated", uid, "select title, body from message_suggestions");
    expect(await read(barista)).toEqual([{ title: "Promo du jour", body: "-30 %" }]);
    expect(await read(stranger)).toEqual([]);
    await expect(save(stranger, "Pirate", "x")).rejects.toThrow(/row-level security/);
  });

  it("refuse un titre sans message", async () => {
    await expect(save(barista, "Promo", "")).rejects.toThrow(/check constraint/);
  });

  it("garde les textes de départ, sauf ceux que le café a changés ou vidés", () => {
    const merged = mergeSuggestions([
      { position: 1, title: "Promo", body: "-30 %" },
      { position: 2, title: "", body: "" },
    ]);
    expect(merged).toEqual([
      { title: "Promo", body: "-30 %" },
      { title: "", body: "" },
      ...DEFAULT_SUGGESTIONS.slice(2),
    ]);
  });
});

describe("destinataires d'un message", () => {
  it("sont lisibles par l'équipe du café, et écrits seulement par le serveur", async () => {
    const [code] = await t.createCards(cafe, 1);
    const { client_id } = await t.openCard(code);
    const [{ id }] = await t.as<{ id: string }>(
      "service_role",
      null,
      "insert into notifications (business_id, target, segment, title, body) values ($1, 'segment', 'nouveaux', 'T', 'M') returning id",
      [cafe],
    );
    const insert = "insert into notification_recipients (notification_id, client_id) values ($1, $2)";
    await expect(t.as("authenticated", barista, insert, [id, client_id])).rejects.toThrow(
      /permission denied/,
    );
    await t.as("service_role", null, insert, [id, client_id]);
    const count = async (uid: string) =>
      (await t.as("authenticated", uid, "select client_id from notification_recipients")).length;
    expect(await count(barista)).toBe(1);
    expect(await count(stranger)).toBe(0);
  });
});
