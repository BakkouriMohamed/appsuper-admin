const withoutAccents = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** « Café Atlas » → « cafe-atlas ». */
export function slugify(name: string): string {
  return (
    withoutAccents(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "cafe"
  );
}

const COMMON_WORDS = new Set(["CAFE", "COFFEE", "SHOP", "RESTAURANT", "LE", "LA", "LES", "THE", "DE", "DU"]);

/** Propose 3 lettres pour les cartes : « Café Atlas » → « ATL ». */
export function suggestPrefix(name: string): string {
  const words = withoutAccents(name)
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter(Boolean);
  const main = words.filter((word) => !COMMON_WORDS.has(word));
  const letters = (main.length > 0 ? main : words).join("");
  return letters.length >= 2 ? letters.slice(0, 3) : "";
}

// Sans 0/O ni 1/l/I, pour être dicté ou recopié sans erreur. 32 caractères : chacun a la même probabilité.
const PASSWORD_CHARS = "abcdefghjkmnpqrstuvwxyz23456789A";

export function generatePassword(length = 12): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => PASSWORD_CHARS[byte % PASSWORD_CHARS.length]).join("");
}
