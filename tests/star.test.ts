import { describe, expect, it } from "vitest";
import { starSegments } from "@/lib/star";

describe("starSegments", () => {
  it("fait une part par café, de 1 à 50", () => {
    for (let count = 1; count <= 50; count++) {
      const segments = starSegments(count, 23);
      expect(segments).toHaveLength(count);
      expect(segments.join("")).not.toMatch(/NaN|Infinity/);
    }
  });

  it("garde au moins 8 branches quand il faut peu de cafés", () => {
    for (const count of [1, 2, 3, 4]) {
      // Chaque branche ajoute deux traits, plus deux traits par part pour rejoindre le centre.
      const lines = starSegments(count, 23).join("").match(/L/g)!.length;
      expect((lines - 2 * count) / 2).toBeGreaterThanOrEqual(8);
    }
  });
});
