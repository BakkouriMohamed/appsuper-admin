import { describe, expect, it } from "vitest";
import { beanRing } from "@/lib/beans";

describe("beanRing", () => {
  it("pose un grain par café, de 1 à 50", () => {
    for (let count = 1; count <= 50; count++) {
      const beans = beanRing(count, 23);
      expect(beans).toHaveLength(count);
      expect(JSON.stringify(beans)).not.toMatch(/NaN|null|Infinity/);
    }
  });

  it("laisse un espace entre deux grains voisins", () => {
    for (let count = 3; count <= 50; count++) {
      const [{ rx, ry }] = beanRing(count, 23);
      const distance = 2 * (47 - ry) * Math.sin(Math.PI / count);
      expect(2 * rx).toBeLessThan(distance);
    }
  });
});
