import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { birthdaySchema, isSendingTime } from "@/lib/birthday";
import { createTestDb, type Result } from "./db";

type Ctx = Awaited<ReturnType<typeof createTestDb>>;
let t: Ctx;
let cafe: string;
let barista: string;

beforeEach(async () => {
  t = await createTestDb();
  cafe = await t.createBusiness("CHS");
  barista = await t.createStaff(cafe, "staff");
});
afterEach(() => t.db.close());

let phones = 0;
/** Inscrit un client né aujourd'hui (heure du Maroc), à `days` jours près. */
async function register(days = 0) {
  const { rows } = await t.db.query<{ day: string }>(
    `select '2000-' || to_char((now() at time zone 'Africa/Casablanca')::date + $1::int, 'MM-DD') as day`,
    [days],
  );
  const [{ r }] = await t.as<{ r: Result }>(
    "service_role",
    null,
    "select register_client('chs', 'Salma', $1, $2) as r",
    [`+2126100000${10 + phones++}`, rows[0].day],
  );
  const card = await t.openCard(r.code as string);
  return { id: card.client_id as string, code: r.code as string };
}

const run = () => t.as("service_role", null, "select * from create_birthday_offers()");
const redeem = (uid: string, client: { id: string; code: string }) =>
  t.call(uid, "redeem_birthday_offer", client.id, client.code);

describe("offres du matin", () => {
  it("vise seulement les clients dont c'est l'anniversaire, avec la remise du café", async () => {
    const today = await register();
    await register(1);
    await register(-1);
    await t.db.query("update businesses set birthday_percent = 30");
    expect(await run()).toMatchObject([
      { client_id: today.id, first_name: "Salma", business_name: "Café CHS", percent: 30 },
    ]);
    const { rows } = await t.db.query(
      `select to_char(expires_at at time zone 'Africa/Casablanca', 'HH24:MI') as time,
         expires_at > now() and expires_at <= now() + interval '25 hours' as today from birthday_offers`,
    );
    expect(rows).toEqual([{ time: "00:00", today: true }]);
  });

  it("ne crée jamais deux offres, et ne reprend que les clients pas encore prévenus", async () => {
    const client = await register();
    expect(await run()).toHaveLength(1);
    expect(await run()).toHaveLength(0);
    await t.db.query("update birthday_offers set attempted_at = now() - interval '31 minutes'");
    expect(await run()).toHaveLength(1);
    await t.db.query("update birthday_offers set notified_at = now()");
    expect(await run()).toHaveLength(0);
    // Date changée en cours d'année pour en avoir une deuxième.
    await t.db.query(
      "update birthday_offers set offer_day = offer_day - 40, notified_at = null, attempted_at = null",
    );
    expect(await run()).toHaveLength(0);
    await t.db.query("update birthday_offers set offer_day = offer_day - 325");
    expect(await run()).toMatchObject([{ client_id: client.id }]);
  });

  it("n'envoie rien si l'offre est coupée, le café suspendu ou la carte désactivée", async () => {
    await register();
    for (const [off, on] of [
      ["update businesses set birthday_enabled = false", "update businesses set birthday_enabled = true"],
      ["update businesses set suspended_at = now()", "update businesses set suspended_at = null"],
      ["update cards set status = 'disabled'", "update cards set status = 'active'"],
    ]) {
      await t.db.query(off);
      expect(await run()).toHaveLength(0);
      await t.db.query(on);
    }
    expect(await run()).toHaveLength(1);
  });

  it("est réservée au serveur", async () => {
    await expect(t.as("authenticated", barista, "select * from create_birthday_offers()")).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("validation au comptoir", () => {
  it("marche une seule fois, sans toucher aux cafés", async () => {
    const client = await register();
    expect(await redeem(barista, client)).toEqual({ ok: false, reason: "no_birthday_offer" });
    await run();
    expect(await redeem(barista, client)).toEqual({ ok: true, percent: 20 });
    expect(await redeem(barista, client)).toEqual({ ok: false, reason: "birthday_offer_used" });
    const { rows } = await t.db.query("select stamps, type from clients, visits");
    expect(rows).toEqual([{ stamps: 0, type: "birthday_offer" }]);
  });

  it("refuse le lendemain, et refuse un autre café", async () => {
    const client = await register();
    await run();
    const stranger = await t.createStaff(await t.createBusiness("BBB"), "owner");
    expect(await redeem(stranger, client)).toEqual({ ok: false, reason: "forbidden" });
    expect(await t.as("authenticated", stranger, "select * from birthday_offers")).toEqual([]);
    expect(await t.as("authenticated", barista, "select * from birthday_offers")).toHaveLength(1);
    await t.db.query("update birthday_offers set expires_at = now()");
    expect(await redeem(barista, client)).toEqual({ ok: false, reason: "no_birthday_offer" });
  });

  it("le gérant règle la remise, pas la barista", async () => {
    const owner = await t.createStaff(cafe, "owner");
    const update = (uid: string, percent: number) =>
      t.as("authenticated", uid, "update businesses set birthday_percent = $1 returning birthday_percent", [
        percent,
      ]);
    expect(await update(barista, 50)).toEqual([]);
    expect(await update(owner, 50)).toEqual([{ birthday_percent: 50 }]);
    await expect(update(owner, 0)).rejects.toThrow(/check constraint/);
  });
});

it("envoie seulement le matin, heure du Maroc", () => {
  const at = (time: string) => isSendingTime(new Date(`2026-07-01T${time}+01:00`));
  expect([at("08:59"), at("09:00"), at("11:59"), at("12:00"), at("00:30")]).toEqual([
    false,
    true,
    true,
    false,
    false,
  ]);
});

describe("jour et mois du formulaire", () => {
  const parse = (birthday_day: string, birthday_month: string) =>
    birthdaySchema.safeParse({ birthday_day, birthday_month });

  it("accepte une vraie date, ou rien", () => {
    expect(parse("5", "3").data).toBe("2000-03-05");
    expect(parse("29", "2").data).toBe("2000-02-29");
    expect(parse("", "")).toEqual({ success: true, data: undefined });
  });

  it("refuse une date incomplète ou impossible", () => {
    for (const [day, month] of [
      ["5", ""],
      ["", "3"],
      ["31", "4"],
      ["30", "2"],
    ]) {
      expect(parse(day, month).success).toBe(false);
    }
  });
});
