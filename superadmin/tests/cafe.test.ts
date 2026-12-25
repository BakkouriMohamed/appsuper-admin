import { describe, expect, it } from "vitest";
import { generatePassword, slugify, suggestPrefix } from "@/lib/cafe";

describe("slugify", () => {
  it("retire les accents et les espaces", () => {
    expect(slugify("  Café de l'Étoile ")).toBe("cafe-de-l-etoile");
  });
  it("reste valide pour un nom en arabe", () => {
    expect(slugify("مقهى")).toBe("cafe");
  });
});

describe("suggestPrefix", () => {
  it.each([
    ["Café Atlas", "ATL"],
    ["CHAMSS COFFEE", "CHA"],
    ["Le Café", "LEC"],
    ["مقهى", ""],
  ])("%s → %s", (name, prefix) => expect(suggestPrefix(name)).toBe(prefix));
});

describe("generatePassword", () => {
  it("donne un mot de passe différent à chaque fois, sans caractère ambigu", () => {
    const passwords = Array.from({ length: 50 }, () => generatePassword());
    expect(new Set(passwords).size).toBe(50);
    for (const password of passwords) expect(password).toMatch(/^[a-hjkmnp-z2-9A]{12}$/);
  });
});
