export const CARD_STATUS = {
  unassigned: { label: "Libre", className: "bg-[#E6EEF8] text-[#1E4E8C]" },
  active: { label: "Active", className: "bg-[#E3F1EC] text-primary" },
  disabled: { label: "Désactivée", className: "bg-muted text-muted-foreground" },
} as const;
