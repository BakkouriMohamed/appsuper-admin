/** Couleurs de la page publique /c/<code>, par slug de café. */
type CardTheme = { background: string; card: string; accent: string; onAccent: string };

const DEFAULT_THEME: CardTheme = {
  background: "#FBF7EE",
  card: "#1F6650",
  accent: "#F2B33D",
  onAccent: "#12382D",
};

const THEMES: Record<string, CardTheme> = {
  "chamss-coffee": {
    background: "#F8F1E4",
    card: "#2A160B",
    accent: "#F2B33D",
    onAccent: "#2A160B",
  },
};

export function getCardTheme(slug: string): CardTheme {
  return THEMES[slug] ?? DEFAULT_THEME;
}
