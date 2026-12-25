/** Seuils des groupes de clients. Modifie ces valeurs pour changer le classement. */
export const SEGMENT_RULES = {
  /** Fidèle : au moins ce nombre de visites… */
  loyalMinVisits: 4,
  /** …pendant cette période (jours). */
  loyalWindowDays: 30,
  /** À relancer : pas venu depuis ce nombre de jours. */
  inactiveAfterDays: 14,
  /** Nouveau : fiche créée il y a moins de ce nombre de jours. */
  newWithinDays: 21,
} as const;

export const SEGMENTS = {
  fideles: {
    label: "Fidèles",
    rule: `${SEGMENT_RULES.loyalMinVisits} visites ou plus en ${SEGMENT_RULES.loyalWindowDays} jours.`,
    className: "bg-[#E3F1EC] text-primary",
  },
  relancer: {
    label: "À relancer",
    rule: `Pas venus depuis ${SEGMENT_RULES.inactiveAfterDays} jours.`,
    className: "bg-[#FBEEDD] text-[#8A440A]",
  },
  rares: {
    label: "Rares",
    rule: "Viennent de temps en temps.",
    className: "bg-muted text-muted-foreground",
  },
  nouveaux: {
    label: "Nouveaux",
    rule: `Première carte il y a moins de ${SEGMENT_RULES.newWithinDays} jours.`,
    className: "bg-[#E6EEF8] text-[#1E4E8C]",
  },
} as const;

export type Segment = keyof typeof SEGMENTS;
export const SEGMENT_KEYS = Object.keys(SEGMENTS) as Segment[];

export function isSegment(value: unknown): value is Segment {
  return typeof value === "string" && Object.hasOwn(SEGMENTS, value);
}
