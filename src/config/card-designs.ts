/** Dessins de la carte de fidélité, dans l'ordre des Réglages. Les noms sont aussi dans la base (check). */
export const CARD_DESIGNS = [
  { id: "tampons", name: "Les tampons" },
  { id: "remplit", name: "Le grain qui se remplit" },
  { id: "chiffre", name: "Le grand chiffre" },
  { id: "ticket", name: "Le ticket" },
  { id: "chemin", name: "Le chemin" },
  { id: "etageres", name: "Les étagères" },
] as const;

export type CardDesign = (typeof CARD_DESIGNS)[number]["id"];

export const CARD_DESIGN_IDS = CARD_DESIGNS.map(({ id }) => id);

/** Un dessin inconnu ou absent devient la carte à tampons. */
export function toCardDesign(value: unknown): CardDesign {
  return CARD_DESIGN_IDS.find((id) => id === value) ?? "tampons";
}
