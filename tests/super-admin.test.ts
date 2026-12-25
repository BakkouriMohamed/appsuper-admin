import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type Result } from "./db";

type Ctx = Awaited<ReturnType<typeof createTestDb>>;
let t: Ctx;
let cafe: string;
let owner: string;
let cards: string[];

beforeEach(async () => {
  t = await createTestDb();
  cafe = await t.createBusiness("CHS");
  owner = await t.createStaff(cafe, "owner");
  cards = await t.createCards(cafe, 2);
});

afterEach(() => t.db.close());

async function newUser() {
  const { rows } = await t.db.query<{ id: string }>("insert into auth.users default values returning id");
  return rows[0].id;
}

const CREATE = "select create_business($1, $2, $3, 8, '1 café offert', $4, 'g@test') as r";

async function createBusiness(name: string, slug: string, prefix: string, ownerId: string) {
  const rows = await t.as<{ r: Result }>("service_role", null, CREATE, [name, slug, prefix, ownerId]);
  return rows[0].r;
}

const suspend = () => t.db.query("update businesses set suspended_at = now() where id = $1", [cafe]);

describe("accès super-admin", () => {
  it("ne reconnaît que les comptes de la liste", async () => {
    const boss = await newUser();
    await t.db.query("insert into super_admins (user_id) values ($1)", [boss]);
    expect(await t.call(boss, "is_super_admin")).toBe(true);
    expect(await t.call(owner, "is_super_admin")).toBe(false);
  });

  it("interdit à un gérant de se nommer super-admin ou de lire la liste", async () => {
    await expect(
      t.as("authenticated", owner, "insert into super_admins (user_id) values ($1)", [owner]),
    ).rejects.toThrow(/permission denied/);
    await expect(t.as("authenticated", owner, "select * from super_admins")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("réserve la création et la liste des cafés au serveur", async () => {
    await expect(t.as("authenticated", owner, CREATE, ["Pirate", "pirate", "PIR", owner])).rejects.toThrow(
      /permission denied/,
    );
    await expect(t.as("authenticated", owner, "select * from business_overview()")).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("création d'un café", () => {
  it("crée le café et son gérant, qui ne voit que son café", async () => {
    const gerant = await newUser();
    const created = await createBusiness("Café Atlas", "cafe-atlas", "ATL", gerant);
    expect(created).toMatchObject({ ok: true });
    const rows = await t.as<{ id: string }>("authenticated", gerant, "select id from businesses");
    expect(rows).toEqual([{ id: created.id }]);
  });

  it("refuse un préfixe déjà pris", async () => {
    expect(await createBusiness("Autre", "autre", "CHS", await newUser())).toEqual({
      ok: false,
      reason: "prefix_taken",
    });
  });

  it("accepte deux cafés du même nom", async () => {
    expect(await createBusiness("Atlas", "atlas", "ATL", await newUser())).toMatchObject({ ok: true });
    expect(await createBusiness("Atlas", "atlas", "ATB", await newUser())).toMatchObject({ ok: true });
  });

  it("ne crée pas de café si le gérant a déjà un café", async () => {
    await expect(createBusiness("Deux", "deux", "DEU", owner)).rejects.toThrow(/staff_pkey/);
    const { rows } = await t.db.query("select 1 from businesses where card_prefix = 'DEU'");
    expect(rows).toHaveLength(0);
  });
});

describe("suspension d'un café", () => {
  it("bloque l'équipe sans supprimer les données, puis la réactive", async () => {
    const { client_id } = await t.openCard(cards[0]);
    await suspend();
    expect(await t.as("authenticated", owner, "select * from clients")).toHaveLength(0);
    expect(await t.call(owner, "add_stamp", client_id)).toMatchObject({ ok: false });
    await expect(t.as("authenticated", owner, "select generate_cards(1)")).rejects.toThrow(/forbidden/);

    await t.db.query("update businesses set suspended_at = null where id = $1", [cafe]);
    expect(await t.call(owner, "add_stamp", client_id)).toMatchObject({ ok: true });
  });

  it("met les cartes en pause sans créer de client", async () => {
    await suspend();
    expect(await t.openCard(cards[0])).toMatchObject({ ok: false, reason: "suspended" });
    const { rows } = await t.db.query("select 1 from clients");
    expect(rows).toHaveLength(0);
  });

  it("empêche le gérant de lever lui-même la suspension", async () => {
    await expect(t.as("authenticated", owner, "update businesses set suspended_at = null")).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("liste des cafés", () => {
  it("compte les clients, les cartes et les visites de chaque café", async () => {
    const other = await t.createBusiness("ATL");
    const { client_id } = await t.openCard(cards[0]);
    await t.call(owner, "add_stamp", client_id);
    const rows = await t.as<Record<string, unknown>>(
      "service_role",
      null,
      "select * from business_overview()",
    );
    expect(rows.find((r) => r.id === cafe)).toMatchObject({ clients: 1, cards: 2, visits_30d: 1 });
    expect(rows.find((r) => r.id === other)).toMatchObject({ clients: 0, cards: 0, visits_30d: 0 });
  });
});
