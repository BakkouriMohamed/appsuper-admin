import { CARD_DESIGN_IDS, type CardDesign } from "@/config/card-designs";

/** Les couleurs que le gérant peut changer, dans l'ordre de la fenêtre « Personnaliser ». */
export const COLOR_KEYS = ["card", "text", "coffee", "detail"] as const;
export type CardColors = Record<(typeof COLOR_KEYS)[number], string>;
/** Couleurs choisies par le gérant. Un dessin absent garde ses couleurs de départ. */
export type CustomColors = Partial<Record<CardDesign, CardColors>>;

/** Toutes les couleurs d'une carte. Celles qui ne sont pas dans `CardColors` en sont déduites. */
export type CardPalette = CardColors & {
  /** Fond de la page autour de la carte. */
  page: string;
  /** Contour du cadeau, plus foncé que le cadeau plein. */
  detailLine: string;
  onCoffee: string;
  onDetail: string;
  /** Pointillés et chemin. */
  line: string;
  /** Cafés pas encore pris. */
  empty: string;
  /** Numéros et petits textes. */
  muted: string;
};

const GREEN = "#11553C";
const CREAM = "#FBF3E4";
const CARAMEL = "#E39A3F";
const DARK_CARAMEL = "#C27121";
const BROWN = "#4A2010";
const INK = "#0C3426";
const WHITE = "#FFFFFF";

/** Couleurs de départ des six dessins. */
export const DEFAULT_PALETTES: Record<CardDesign, CardPalette> = {
  tampons: {
    page: "#EBDCC0",
    card: CREAM,
    text: BROWN,
    coffee: GREEN,
    detail: CARAMEL,
    detailLine: DARK_CARAMEL,
    onCoffee: CREAM,
    onDetail: BROWN,
    line: "#BFA98C",
    empty: "#BFA98C",
    muted: "#7D6147",
  },
  remplit: {
    page: "#E7EFE9",
    card: GREEN,
    text: CREAM,
    coffee: CREAM,
    detail: CARAMEL,
    detailLine: CARAMEL,
    onCoffee: GREEN,
    onDetail: BROWN,
    line: "#2F705A",
    empty: "#3C7E67",
    muted: CREAM,
  },
  chiffre: {
    page: CREAM,
    card: CARAMEL,
    text: BROWN,
    coffee: BROWN,
    detail: "#EDB064",
    detailLine: "#EDB064",
    onCoffee: CREAM,
    onDetail: BROWN,
    line: BROWN,
    empty: BROWN,
    muted: BROWN,
  },
  ticket: {
    page: "#E7EFE9",
    card: WHITE,
    text: INK,
    coffee: GREEN,
    detail: CARAMEL,
    detailLine: DARK_CARAMEL,
    onCoffee: CREAM,
    onDetail: BROWN,
    line: "#BFD0C6",
    empty: "#CFDFD6",
    muted: "#4A6057",
  },
  chemin: {
    page: "#E7EFE9",
    card: GREEN,
    text: CREAM,
    coffee: CARAMEL,
    detail: CREAM,
    detailLine: CREAM,
    onCoffee: BROWN,
    onDetail: BROWN,
    line: "#2F705A",
    empty: "#3C7E67",
    muted: CREAM,
  },
  etageres: {
    page: "#F1E4CC",
    card: BROWN,
    text: CREAM,
    coffee: CREAM,
    detail: CARAMEL,
    detailLine: CARAMEL,
    onCoffee: BROWN,
    onDetail: BROWN,
    line: "#B48A6D",
    empty: "#B48A6D",
    muted: CREAM,
  },
};

/** Nom de chaque couleur, selon ce qu'elle colore sur le dessin. */
export const COLOR_LABELS: Record<CardDesign, CardColors> = {
  tampons: { card: "Fond", text: "Texte", coffee: "Tampons", detail: "Cadeau" },
  remplit: { card: "Fond", text: "Texte", coffee: "Grain", detail: "Petite feuille" },
  chiffre: { card: "Fond", text: "Texte et chiffre", coffee: "Barre des cafés", detail: "Grand grain" },
  ticket: { card: "Fond", text: "Texte", coffee: "Bandeau et grains", detail: "Petite feuille" },
  chemin: { card: "Fond", text: "Texte", coffee: "Grains", detail: "Cadeau" },
  etageres: { card: "Fond", text: "Texte", coffee: "Tasses", detail: "Étagères" },
};

const COLOR_PRESETS: { name: string; colors: CardColors }[] = [
  { name: "Crème", colors: { card: CREAM, text: BROWN, coffee: "#7A3E1D", detail: CARAMEL } },
  { name: "Rose", colors: { card: "#FBE4E4", text: "#5A1E2B", coffee: "#B83B5E", detail: "#F0B04F" } },
  { name: "Bleu", colors: { card: "#E3F0F6", text: "#12344D", coffee: "#1F6F8B", detail: "#F0B04F" } },
  { name: "Brique", colors: { card: "#A63D2F", text: "#FFF4E6", coffee: "#FFE3C2", detail: "#F2B84B" } },
  { name: "Nuit", colors: { card: "#1F2A44", text: WHITE, coffee: "#F2C14E", detail: "#F08A6C" } },
  { name: "Noir", colors: { card: "#1E1E1E", text: WHITE, coffee: "#E0B354", detail: "#F5EBD7" } },
];

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** Mélange `share` (0 à 1) de la couleur `b` dans la couleur `a`. */
function mix(a: string, b: string, share: number) {
  const other = channels(b);
  const mixed = channels(a).map((value, i) => Math.round(value + (other[i] - value) * share));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG, de 1 (même couleur) à 21 (noir sur blanc). */
export function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

const readableOn = (background: string) =>
  contrast(CREAM, background) >= contrast(INK, background) ? CREAM : INK;

/** Mélanges tout prêts. Le grand grain du « grand chiffre » passe derrière le texte : il reste discret. */
export function colorPresets(design: CardDesign) {
  if (design !== "chiffre") return COLOR_PRESETS;
  return COLOR_PRESETS.map(({ name, colors }) => ({
    name,
    colors: { ...colors, detail: mix(colors.card, colors.detail, 0.3) },
  }));
}

/** Ce qui empêche de lire la carte, ou `null`. Vérifié dans la fenêtre et à l'enregistrement. */
export function colorProblem(design: CardDesign, colors: CardColors): string | null {
  const { card, text, coffee, detail } = colors;
  if (contrast(card, text) < 3)
    return "Le texte se lit mal sur ce fond. Choisis un texte plus clair ou plus foncé.";
  if (design === "chiffre" && contrast(detail, text) < 3)
    return "Le texte se lit mal sur le grand grain. Choisis un grain plus proche du fond.";
  if (contrast(card, coffee) < 1.5)
    return "Les cafés ne se voient pas sur ce fond. Choisis une couleur plus différente.";
  return null;
}

export function defaultColors(design: CardDesign): CardColors {
  const { card, text, coffee, detail } = DEFAULT_PALETTES[design];
  return { card, text, coffee, detail };
}

export const sameColors = (a: CardColors, b: CardColors) =>
  COLOR_KEYS.every((key) => a[key].toUpperCase() === b[key].toUpperCase());

/** Les couleurs à dessiner. Sans choix du gérant, ce sont exactement celles du dessin d'origine. */
export function cardPalette(design: CardDesign, colors?: CardColors): CardPalette {
  if (!colors || sameColors(colors, defaultColors(design))) return DEFAULT_PALETTES[design];
  const { card, text, coffee, detail } = colors;
  return {
    ...colors,
    // La page reste toujours claire : elle porte aussi des textes gris.
    page: luminance(card) > 0.8 ? mix(card, "#000000", 0.07) : mix(card, WHITE, 0.88),
    detailLine: detail,
    onCoffee: readableOn(coffee),
    onDetail: readableOn(detail),
    line: mix(card, text, 0.3),
    empty: mix(card, text, 0.22),
    muted: mix(text, card, 0.15),
  };
}

const HEX = /^#[0-9a-f]{6}$/i;

/** Lit la colonne `card_colors`. Les couleurs vont dans le style de la page : tout ce qui n'est pas #RRGGBB est ignoré. */
export function toCustomColors(value: unknown): CustomColors {
  const result: CustomColors = {};
  if (typeof value !== "object" || value === null) return result;
  for (const design of CARD_DESIGN_IDS) {
    const colors = (value as Record<string, Partial<CardColors> | undefined>)[design];
    if (colors && COLOR_KEYS.every((key) => typeof colors[key] === "string" && HEX.test(colors[key]))) {
      const { card, text, coffee, detail } = colors as CardColors;
      result[design] = { card, text, coffee, detail };
    }
  }
  return result;
}
