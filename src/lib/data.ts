import "server-only";
import { SEGMENT_RULES } from "@/config/segments";
import { getSegment } from "@/lib/segments";
import { mergeSuggestions } from "@/lib/suggestions";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 1000;

/** L'API Supabase renvoie au plus 1000 lignes par requête : on lit toutes les pages. */
async function fetchAll<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: Error | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

/** Clients du café connecté, les derniers venus en premier, avec leur groupe. */
export async function getClients() {
  const supabase = await createClient();
  const rows = await fetchAll((from, to) =>
    supabase.rpc("client_overview", { p_window_days: SEGMENT_RULES.loyalWindowDays }).range(from, to),
  );
  return rows.map((row) => ({ ...row, segment: getSegment(row) }));
}

/** Cartes physiques. Celles créées par le formulaire d'inscription n'ont rien à écrire en NFC. */
export async function getCards() {
  const supabase = await createClient();
  return fetchAll((from, to) =>
    supabase
      .from("cards")
      .select("code, status, client:clients(id, display_name)")
      .eq("origin", "nfc")
      .order("code")
      .range(from, to),
  );
}

export async function getDashboardStats() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_stats");
  if (error) throw error;
  return data as { clients: number; visits_this_week: number; rewards_given: number };
}

export async function getRecentVisits(limit: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("visits")
    .select("id, type, created_at, client:clients!inner(id, display_name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

/** Les 4 suggestions de message du café connecté, y compris celles qu'il a vidées. */
export async function getSuggestions() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("message_suggestions").select("position, title, body");
  if (error) throw error;
  return mergeSuggestions(data);
}
