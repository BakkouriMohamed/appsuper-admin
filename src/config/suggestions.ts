export type Suggestion = { title: string; body: string };

/** Suggestions de départ, tant que le café n'a pas écrit les siennes dans Réglages. */
export const DEFAULT_SUGGESTIONS: Suggestion[] = [
  { title: "-20 % pour toi", body: "Viens nous voir aujourd'hui et profite de -20 % sur ta commande." },
  { title: "Offre café", body: "Aujourd'hui seulement : une réduction spéciale sur les cafés." },
  { title: "Offre thé", body: "Aujourd'hui seulement : une réduction spéciale sur les thés." },
  { title: "Offre limonade", body: "Aujourd'hui seulement : une réduction spéciale sur les limonades." },
];
