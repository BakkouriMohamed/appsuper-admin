import { describe, expect, it } from "vitest";
import {
  cardPalette,
  colorPresets,
  colorProblem,
  contrast,
  DEFAULT_PALETTES,
  defaultColors,
  toCustomColors,
} from "@/config/card-colors";
import { CARD_DESIGN_IDS } from "@/config/card-designs";
import { createTestDb } from "./db";

const colors = { card: "#1F2A44", text: "#FFFFFF", coffee: "#F2C14E", detail: "#F08A6C" };

describe("couleurs de la carte", () => {
  it("garde les couleurs de départ sans choix du gérant", () => {
    for (const id of CARD_DESIGN_IDS) {
      expect(cardPalette(id)).toBe(DEFAULT_PALETTES[id]);
      expect(cardPalette(id, defaultColors(id))).toBe(DEFAULT_PALETTES[id]);
      expect(colorProblem(id, defaultColors(id))).toBeNull();
    }
  });

  it("propose des mélanges lisibles, sur une page toujours claire", () => {
    for (const id of CARD_DESIGN_IDS) {
      for (const preset of colorPresets(id)) {
        expect(contrast(preset.colors.card, preset.colors.text)).toBeGreaterThan(4.5);
        expect(colorProblem(id, preset.colors)).toBeNull();
      }
    }
    for (const card of ["#000000", "#FFFFFF", "#808080", "#E8E8E8", "#FFFF00", "#1F2A44"]) {
      expect(contrast(cardPalette("tampons", { ...colors, card }).page, "#4A6057")).toBeGreaterThan(4.5);
    }
  });

  it("refuse un texte ou des cafés invisibles", () => {
    expect(colorProblem("tampons", { ...colors, text: "#2A3A5A" })).toMatch(/texte/);
    expect(colorProblem("tampons", { ...colors, coffee: colors.card })).toMatch(/cafés/);
    expect(colorProblem("chiffre", { ...colors, detail: "#FFFFFF" })).toMatch(/grain/);
  });

  it("ignore tout ce qui n'est pas une couleur", () => {
    expect(toCustomColors(null)).toEqual({});
    expect(toCustomColors("x")).toEqual({});
    expect(
      toCustomColors({
        tampons: colors,
        ticket: { ...colors, card: "url(https://exemple.com)" },
        chemin: { card: "#000000" },
        autre: colors,
      }),
    ).toEqual({ tampons: colors });
  });

  it("le gérant change les couleurs, pas la barista ni un autre café", async () => {
    const t = await createTestDb();
    const cafe = await t.createBusiness("AAA");
    const owner = await t.createStaff(cafe, "owner");
    const barista = await t.createStaff(cafe, "staff");
    const stranger = await t.createStaff(await t.createBusiness("BBB"), "owner");
    const update = (uid: string, value: unknown) =>
      t.as(
        "authenticated",
        uid,
        "update businesses set card_colors = $1 where id = $2 returning card_colors",
        [JSON.stringify(value), cafe],
      );
    const { rows } = await t.db.query("select card_colors from businesses where id = $1", [cafe]);
    expect(rows).toEqual([{ card_colors: {} }]);
    expect(await update(barista, { tampons: colors })).toEqual([]);
    expect(await update(stranger, { tampons: colors })).toEqual([]);
    const all = Object.fromEntries(CARD_DESIGN_IDS.map((id) => [id, colors]));
    expect(await update(owner, all)).toEqual([{ card_colors: all }]);
    await expect(update(owner, [])).rejects.toThrow(/check constraint/);
    await expect(update(owner, { a: "x".repeat(2000) })).rejects.toThrow(/check constraint/);
  });
});
