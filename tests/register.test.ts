import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type Result } from "./db";

type Ctx = Awaited<ReturnType<typeof createTestDb>>;
let t: Ctx;
let cafe: string;

beforeEach(async () => {
  t = await createTestDb();
  cafe = await t.createBusiness("CHS");
});
afterEach(() => t.db.close());

const PHONE = "+212612345678";

async function register(slug = "chs", name = "Salma", phone = PHONE) {
  const rows = await t.as<{ r: Result }>("service_role", null, "select register_client($1, $2, $3) as r", [
    slug,
    name,
    phone,
  ]);
  return rows[0].r;
}

describe("inscription par la plaque", () => {
  it("crée le client et une carte active, utilisable au comptoir", async () => {
    const result = await register("chs", " Salma ");
    expect(result).toMatchObject({ ok: true, code: expect.stringMatching(/^CHS-0001-/) });
    const card = await t.openCard(result.code as string);
    expect(card).toMatchObject({ ok: true, display_name: "Salma", stamps: 0 });

    const staff = await t.createStaff(cafe, "staff");
    expect(await t.call(staff, "add_stamp", card.client_id, result.code)).toEqual({ ok: true, stamps: 1 });
    const overview = await t.as("authenticated", staff, "select * from client_overview(30)");
    expect(overview).toMatchObject([{ display_name: "Salma", phone: PHONE, card_code: result.code }]);
    const { rows } = await t.db.query("select consent_at is not null as consent, origin from clients, cards");
    expect(rows).toEqual([{ consent: true, origin: "inscription" }]);
  });

  it("refuse un numéro déjà inscrit sans donner sa carte, mais l'accepte dans un autre café", async () => {
    await register();
    expect(await register("chs", "Voleur")).toEqual({ ok: false, reason: "phone_used" });
    await t.createBusiness("MED");
    expect(await register("med")).toMatchObject({ ok: true });
  });

  it("refuse un café inconnu ou suspendu", async () => {
    expect(await register("rien")).toEqual({ ok: false, reason: "unknown" });
    await t.db.query("update businesses set suspended_at = now()");
    expect(await register()).toEqual({ ok: false, reason: "suspended" });
  });

  it("freine les robots après 30 inscriptions en 10 minutes", async () => {
    for (let i = 10; i < 40; i++) {
      expect(await register("chs", "A", `+2126000000${i}`)).toMatchObject({ ok: true });
    }
    expect(await register()).toEqual({ ok: false, reason: "busy" });
    await t.db.query("update clients set consent_at = consent_at - interval '11 minutes'");
    expect(await register()).toMatchObject({ ok: true });
  });

  it("est réservée au serveur", async () => {
    const owner = await t.createStaff(cafe, "owner");
    for (const [role, uid] of [
      ["anon", null],
      ["authenticated", owner],
    ] as const) {
      await expect(t.as(role, uid, "select register_client('chs', 'A', $1)", [PHONE])).rejects.toThrow(
        /permission denied/,
      );
    }
  });
});
