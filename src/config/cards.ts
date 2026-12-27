export const CARD_STATUS = {
  unassigned: { label: "Libre", className: "bg-[#FCEBC8] text-[#6B4300]" },
  active: { label: "Active", className: "bg-secondary text-primary" },
  disabled: { label: "Désactivée", className: "bg-muted text-muted-foreground" },
} as const;

/** Un message du gérant reste affiché ce nombre de jours sur la carte web. */
export const MESSAGE_VISIBLE_DAYS = 7;
