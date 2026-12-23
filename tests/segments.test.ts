import { describe, expect, it } from "vitest";
import { countBySegment, getSegment } from "@/lib/segments";

const NOW = new Date("2026-12-23T12:00:00Z").getTime();
const daysAgo = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const segment = (created: number, lastVisit: number | null, recentVisits: number) =>
  getSegment(
    {
      created_at: daysAgo(created),
      last_visit_at: lastVisit === null ? null : daysAgo(lastVisit),
      recent_visits: recentVisits,
    },
    NOW,
  );

describe("groupes de clients", () => {
  it("classe en Fidèles à partir de 4 visites en 30 jours", () => {
    expect(segment(60, 1, 4)).toBe("fideles");
    expect(segment(60, 1, 3)).toBe("rares");
  });

  it("classe en À relancer après 14 jours d'absence, même un ancien fidèle", () => {
    expect(segment(60, 13.9, 5)).toBe("fideles");
    expect(segment(60, 14, 5)).toBe("relancer");
    expect(segment(20, null, 0)).toBe("relancer");
  });

  it("classe en Nouveaux les fiches de moins de 21 jours", () => {
    expect(segment(2, null, 0)).toBe("nouveaux");
    expect(segment(20, 1, 2)).toBe("nouveaux");
    expect(segment(21, 1, 2)).toBe("rares");
  });

  it("compte les clients de chaque groupe", () => {
    expect(countBySegment([{ segment: "fideles" }, { segment: "fideles" }, { segment: "rares" }])).toEqual({
      fideles: 2,
      relancer: 0,
      rares: 1,
      nouveaux: 0,
    });
  });
});
