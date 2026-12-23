import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIGRATIONS = join(import.meta.dirname, "../supabase/migrations");

// Reproduit le minimum de Supabase dont les migrations ont besoin :
// les rôles, auth.users et auth.uid().
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

export type Result = { ok: boolean; reason?: string } & Record<string, unknown>;

async function createTemplate() {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
  }
  const dump = await db.dumpDataDir("none");
  await db.close();
  return dump;
}

let template: ReturnType<typeof createTemplate> | undefined;

/** Base Postgres en mémoire avec les vraies migrations du projet, neuve à chaque appel. */
export async function createTestDb() {
  template ??= createTemplate();
  const db = await PGlite.create({ loadDataDir: await template });

  /** Exécute une requête avec le rôle et l'utilisateur donnés, comme l'API Supabase. */
  async function as<T = Record<string, unknown>>(
    role: "anon" | "authenticated" | "service_role",
    uid: string | null,
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    return db.transaction(async (tx) => {
      await tx.query("select set_config('test.uid', $1, true)", [uid ?? ""]);
      await tx.exec(`set local role ${role}`);
      return (await tx.query<T>(sql, params)).rows;
    });
  }

  async function createBusiness(prefix: string) {
    const { rows } = await db.query<{ id: string }>(
      "insert into businesses (name, slug, card_prefix) values ($1, $2, $3) returning id",
      [`Café ${prefix}`, prefix.toLowerCase(), prefix],
    );
    return rows[0].id;
  }

  async function createStaff(businessId: string, role: "owner" | "staff") {
    const { rows } = await db.query<{ id: string }>("insert into auth.users default values returning id");
    await db.query("insert into staff (user_id, business_id, role, email) values ($1, $2, $3, 'x@test')", [
      rows[0].id,
      businessId,
      role,
    ]);
    return rows[0].id;
  }

  async function createCards(businessId: string, count: number) {
    const rows = await as<{ code: string }>("service_role", null, "select create_cards($1, $2) as code", [
      businessId,
      count,
    ]);
    return rows.map((r) => r.code).sort();
  }

  async function openCard(code: string) {
    const rows = await as<{ r: Result }>("service_role", null, "select open_card($1) as r", [code]);
    return rows[0].r;
  }

  /** Appelle une fonction métier en tant que membre du staff connecté. */
  async function call(uid: string, fn: string, ...args: unknown[]) {
    const placeholders = args.map((_, i) => `$${i + 1}`).join(", ");
    const rows = await as<{ r: Result }>("authenticated", uid, `select ${fn}(${placeholders}) as r`, args);
    return rows[0].r;
  }

  /** Recule les visites d'un client dans le passé pour simuler le temps qui passe. */
  async function passTime(clientId: unknown, minutes: number) {
    await db.query(
      "update visits set created_at = created_at - make_interval(mins => $2) where client_id = $1",
      [clientId, minutes],
    );
  }

  return { db, as, createBusiness, createStaff, createCards, openCard, call, passTime };
}
