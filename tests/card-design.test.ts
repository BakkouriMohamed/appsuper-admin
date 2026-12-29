import { describe, expect, it } from "vitest";
import { CARD_DESIGN_IDS, toCardDesign } from "@/config/card-designs";
import { gridCells, shelfColumns, smoothPath, trailPoints } from "@/lib/card-layout";
import { createTestDb } from "./db";

describe("dessins de la carte", () => {
  it("prend la carte à tampons quand le réglage manque", () => {
    expect(toCardDesign(undefined)).toBe("tampons");
    expect(toCardDesign("inconnu")).toBe("tampons");
    expect(toCardDesign("ticket")).toBe("ticket");
  });

  it("range de 1 à 50 cafés et le cadeau sans sortir du dessin", () => {
    for (let count = 2; count <= 51; count++) {
      for (const { points, cell, height } of [
        trailPoints(count, 310, 92),
        { ...gridCells(count, 310, 103), points: gridCells(count, 310, 103).cells },
      ]) {
        expect(points).toHaveLength(count);
        for (const { x, y } of points) {
          expect(x).toBeGreaterThanOrEqual(cell * 0.42);
          expect(x).toBeLessThanOrEqual(310 - cell * 0.42);
          expect(y).toBeGreaterThanOrEqual(cell * 0.4);
          expect(y).toBeLessThanOrEqual(height - cell * 0.4);
        }
        expect(smoothPath(points)).not.toMatch(/NaN|undefined/);
      }
      expect(Math.ceil((count - 1) / shelfColumns(count - 1))).toBeLessThanOrEqual(5);
    }
  });

  it("le gérant choisit la carte, pas la barista, et la base connaît tous les dessins", async () => {
    const t = await createTestDb();
    const cafe = await t.createBusiness("AAA");
    const owner = await t.createStaff(cafe, "owner");
    const barista = await t.createStaff(cafe, "staff");
    const stranger = await t.createStaff(await t.createBusiness("BBB"), "owner");
    const update = (uid: string, design: string) =>
      t.as(
        "authenticated",
        uid,
        "update businesses set card_design = $1 where id = $2 returning card_design",
        [design, cafe],
      );
    const { rows } = await t.db.query("select card_design from businesses where id = $1", [cafe]);
    expect(rows).toEqual([{ card_design: "tampons" }]);
    expect(await update(barista, "ticket")).toEqual([]);
    expect(await update(stranger, "ticket")).toEqual([]);
    for (const id of CARD_DESIGN_IDS) expect(await update(owner, id)).toEqual([{ card_design: id }]);
    await expect(update(owner, "autre")).rejects.toThrow(/check constraint/);
  });
});
