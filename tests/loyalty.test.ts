import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./db";

type Ctx = Awaited<ReturnType<typeof createTestDb>>;
let t: Ctx;
let cafe: string;
let owner: string;
let staff: string;
let cards: string[];

beforeEach(async () => {
  t = await createTestDb();
  cafe = await t.createBusiness("CHS");
  owner = await t.createStaff(cafe, "owner");
  staff = await t.createStaff(cafe, "staff");
  cards = await t.createCards(cafe, 5);
});

afterEach(() => t.db.close());

async function stampTimes(clientId: unknown, n: number) {
  for (let i = 0; i < n; i++) {
    expect(await t.call(staff, "add_stamp", clientId)).toMatchObject({ ok: true });
    await t.passTime(clientId, 31);
  }
}

describe("codes des cartes", () => {
  it("numérote les cartes et ajoute un suffixe secret", async () => {
    expect(cards.map((c) => c.slice(0, 8))).toEqual([
      "CHS-0001",
      "CHS-0002",
      "CHS-0003",
      "CHS-0004",
      "CHS-0005",
    ]);
    for (const c of cards) expect(c).toMatch(/^CHS-\d{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(new Set(cards.map((c) => c.slice(-4))).size).toBeGreaterThan(1);
  });

  it("continue la numérotation au lot suivant", async () => {
    const rows = await t.as<{ code: string }>("authenticated", owner, "select generate_cards(2) as code");
    expect(rows.map((r) => r.code.slice(0, 8)).sort()).toEqual(["CHS-0006", "CHS-0007"]);
  });

  it("réserve la génération au gérant", async () => {
    await expect(t.as("authenticated", staff, "select generate_cards(2)")).rejects.toThrow(/forbidden/);
  });
});

describe("premier scan : Client N", () => {
  it("crée Client 1, Client 2… dans l'ordre des scans", async () => {
    expect(await t.openCard(cards[3])).toMatchObject({ ok: true, display_name: "Client 1", stamps: 0 });
    expect(await t.openCard(cards[0])).toMatchObject({ ok: true, display_name: "Client 2" });
  });

  it("reconnaît la carte aux scans suivants, même en minuscules", async () => {
    const first = await t.openCard(cards[0]);
    const again = await t.openCard(cards[0].toLowerCase());
    expect(again.client_id).toBe(first.client_id);
    expect((await t.db.query("select 1 from clients")).rows).toHaveLength(1);
  });

  it("ne crée rien pour un code inconnu ou sans son suffixe", async () => {
    expect(await t.openCard("CHS-9999-AAAA")).toEqual({ ok: false, reason: "unknown" });
    expect(await t.openCard("CHS-0001")).toEqual({ ok: false, reason: "unknown" });
    expect((await t.db.query("select 1 from clients")).rows).toHaveLength(0);
  });

  it("numérote les clients séparément pour chaque café", async () => {
    await t.openCard(cards[0]);
    const other = await t.createCards(await t.createBusiness("MED"), 1);
    expect(await t.openCard(other[0])).toMatchObject({ display_name: "Client 1" });
  });
});

describe("ajout d'un café", () => {
  it("ajoute un café et refuse un deuxième avant 30 minutes", async () => {
    const { client_id } = await t.openCard(cards[0]);
    expect(await t.call(staff, "add_stamp", client_id, cards[0])).toEqual({ ok: true, stamps: 1 });
    expect(await t.call(staff, "add_stamp", client_id, cards[0])).toMatchObject({
      ok: false,
      reason: "cooldown",
    });
    await t.passTime(client_id, 29);
    expect(await t.call(staff, "add_stamp", client_id)).toMatchObject({ reason: "cooldown" });
    await t.passTime(client_id, 2);
    expect(await t.call(staff, "add_stamp", client_id)).toEqual({ ok: true, stamps: 2 });
  });

  it("respecte le délai configuré par le café", async () => {
    await t.db.query("update businesses set stamp_cooldown_minutes = 0");
    const { client_id } = await t.openCard(cards[0]);
    await t.call(staff, "add_stamp", client_id);
    expect(await t.call(staff, "add_stamp", client_id)).toEqual({ ok: true, stamps: 2 });
  });

  it("refuse le staff d'un autre café et les visiteurs", async () => {
    const { client_id } = await t.openCard(cards[0]);
    const stranger = await t.createStaff(await t.createBusiness("MED"), "owner");
    expect(await t.call(stranger, "add_stamp", client_id)).toEqual({ ok: false, reason: "forbidden" });
    await expect(t.as("anon", null, "select add_stamp($1)", [client_id])).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("récompense", () => {
  it("se débloque à 8 cafés, bloque le 9e, puis remet le compteur à 0", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await stampTimes(client_id, 7);
    expect(await t.call(staff, "redeem_reward", client_id)).toEqual({
      ok: false,
      reason: "not_enough_stamps",
    });
    await stampTimes(client_id, 1);
    expect(await t.call(staff, "add_stamp", client_id)).toEqual({ ok: false, reason: "reward_ready" });
    expect(await t.call(staff, "redeem_reward", client_id)).toEqual({ ok: true, stamps: 0 });
    expect(await t.call(staff, "redeem_reward", client_id)).toMatchObject({ ok: false });
    const { rows } = await t.db.query("select stamps, total_visits, rewards_redeemed from clients");
    expect(rows).toEqual([{ stamps: 0, total_visits: 8, rewards_redeemed: 1 }]);
  });
});

describe("renommer un client", () => {
  it("remplace Client N par le prénom sans toucher aux cafés", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await stampTimes(client_id, 2);
    expect(await t.call(owner, "rename_client", client_id, "  Salma ", null)).toEqual({ ok: true });
    expect(await t.openCard(cards[0])).toMatchObject({ display_name: "Salma", stamps: 2 });
    await t.call(owner, "rename_client", client_id, "", null);
    expect(await t.openCard(cards[0])).toMatchObject({ display_name: "Client 1" });
  });

  it("est réservé au gérant", async () => {
    const { client_id } = await t.openCard(cards[0]);
    expect(await t.call(staff, "rename_client", client_id, "Salma", null)).toMatchObject({
      reason: "forbidden",
    });
  });
});

describe("carte perdue", () => {
  it("désactive l'ancien code et garde la fiche et ses cafés", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await stampTimes(client_id, 3);
    expect(await t.call(owner, "replace_card", client_id, "chs-0002")).toEqual({ ok: true, code: cards[1] });
    expect(await t.openCard(cards[0])).toMatchObject({ ok: false, reason: "disabled" });
    expect(await t.openCard(cards[1])).toMatchObject({ ok: true, client_id, stamps: 3 });
    expect(await t.call(staff, "add_stamp", client_id, cards[0])).toMatchObject({ reason: "card_inactive" });
  });

  it("reprend une carte scannée par erreur si sa fiche est vide", async () => {
    const lost = await t.openCard(cards[0]);
    await t.openCard(cards[1]);
    expect(await t.call(owner, "replace_card", lost.client_id, cards[1])).toMatchObject({ ok: true });
    expect((await t.db.query("select id from clients")).rows).toEqual([{ id: lost.client_id }]);
  });

  it("refuse la carte d'un vrai client et une carte désactivée", async () => {
    const lost = await t.openCard(cards[0]);
    const other = await t.openCard(cards[1]);
    await stampTimes(other.client_id, 1);
    expect(await t.call(owner, "replace_card", lost.client_id, cards[1])).toMatchObject({
      reason: "card_used",
    });
    await t.call(owner, "disable_card", cards[2]);
    expect(await t.call(owner, "replace_card", lost.client_id, cards[2])).toMatchObject({
      reason: "card_used",
    });
    expect(await t.openCard(cards[0])).toMatchObject({ ok: true });
  });
});

describe("isolation entre cafés (RLS)", () => {
  it("ne montre que les données de son café", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await t.call(staff, "add_stamp", client_id);
    const stranger = await t.createStaff(await t.createBusiness("MED"), "owner");
    for (const table of ["clients", "cards", "visits"]) {
      expect(await t.as("authenticated", staff, `select * from ${table}`)).not.toHaveLength(0);
      expect(await t.as("authenticated", stranger, `select * from ${table}`)).toHaveLength(0);
      await expect(t.as("anon", null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
    expect(await t.call(stranger, "rename_client", client_id, "X", null)).toMatchObject({
      reason: "forbidden",
    });
    expect(await t.call(stranger, "replace_card", client_id, cards[1])).toMatchObject({
      reason: "forbidden",
    });
  });

  it("empêche d'écrire directement dans les compteurs ou les rôles", async () => {
    await t.openCard(cards[0]);
    await expect(t.as("authenticated", owner, "update clients set stamps = 8")).rejects.toThrow(
      /permission denied/,
    );
    await expect(t.as("authenticated", staff, "update staff set role = 'owner'")).rejects.toThrow(
      /permission denied/,
    );
    await expect(t.as("authenticated", owner, "select open_card('x')")).rejects.toThrow(/permission denied/);
    await expect(t.as("authenticated", owner, "select create_cards($1, 1)", [cafe])).rejects.toThrow(
      /permission denied/,
    );
  });

  it("réserve les réglages et les notifications au gérant", async () => {
    const update = "update businesses set stamps_required = 6 returning id";
    expect(await t.as("authenticated", staff, update)).toHaveLength(0);
    expect(await t.as("authenticated", owner, update)).toHaveLength(1);
    const insert =
      "insert into notifications (business_id, target, segment, title, body, status) values ($1, 'segment', 'fideles', 'T', 'B', $2)";
    await expect(t.as("authenticated", staff, insert, [cafe, "draft"])).rejects.toThrow(/row-level security/);
    await expect(t.as("authenticated", owner, insert, [cafe, "sent"])).rejects.toThrow(/row-level security/);
    await t.as("authenticated", owner, insert, [cafe, "draft"]);
  });
});

describe("chiffres clés", () => {
  it("compte les clients, les visites de la semaine et les récompenses", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await t.call(staff, "add_stamp", client_id);
    const rows = await t.as<{ r: unknown }>("authenticated", staff, "select dashboard_stats() as r");
    expect(rows[0].r).toEqual({ clients: 1, visits_this_week: 1, rewards_given: 0 });
    const overview = await t.as("authenticated", staff, "select * from client_overview(30)");
    expect(overview).toMatchObject([{ display_name: "Client 1", recent_visits: 1, card_code: cards[0] }]);
  });
});
