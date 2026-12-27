import { DEFAULT_SUGGESTIONS, type Suggestion } from "@/config/suggestions";

/** Textes du café, complétés par ceux de départ. Une suggestion vidée par le café reste vide. */
export function mergeSuggestions(rows: (Suggestion & { position: number })[]): Suggestion[] {
  return DEFAULT_SUGGESTIONS.map((suggestion, index) => {
    const row = rows.find(({ position }) => position === index + 1);
    return row ? { title: row.title, body: row.body } : suggestion;
  });
}
