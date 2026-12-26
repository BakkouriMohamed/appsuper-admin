export const CARD_STATUS = {
  unassigned: { label: "Libre", className: "bg-[#FCEBC8] text-[#6B4300]" },
  active: { label: "Active", className: "bg-secondary text-primary" },
  disabled: { label: "Désactivée", className: "bg-muted text-muted-foreground" },
} as const;
