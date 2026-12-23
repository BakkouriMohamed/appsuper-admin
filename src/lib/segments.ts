import { SEGMENT_KEYS, SEGMENT_RULES, type Segment } from "@/config/segments";

const DAY_MS = 24 * 60 * 60 * 1000;

export type ClientActivity = {
  created_at: string;
  last_visit_at: string | null;
  /** Visites pendant SEGMENT_RULES.loyalWindowDays. */
  recent_visits: number;
};

/** Classe un client dans un seul groupe. L'absence passe avant tout le reste. */
export function getSegment(client: ClientActivity, now = Date.now()): Segment {
  const daysSince = (date: string) => (now - new Date(date).getTime()) / DAY_MS;

  if (daysSince(client.last_visit_at ?? client.created_at) >= SEGMENT_RULES.inactiveAfterDays) {
    return "relancer";
  }
  if (client.recent_visits >= SEGMENT_RULES.loyalMinVisits) return "fideles";
  if (daysSince(client.created_at) < SEGMENT_RULES.newWithinDays) return "nouveaux";
  return "rares";
}

export function countBySegment(clients: { segment: Segment }[]): Record<Segment, number> {
  const counts = Object.fromEntries(SEGMENT_KEYS.map((key) => [key, 0])) as Record<Segment, number>;
  for (const client of clients) counts[client.segment]++;
  return counts;
}
