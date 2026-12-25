import { cn } from "@/lib/utils";

/** Logo admincomptoir : l'étoile de Comptoir et le nom du site. `onDark` inverse l'étoile pour un fond vert. */
export function Logo({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  const star = onDark ? "var(--brand-cream)" : "var(--primary)";
  const letter = onDark ? "var(--primary)" : "var(--brand-cream)";
  return (
    <span className={cn("flex items-center gap-[0.3em] font-heading font-bold", className)}>
      <svg viewBox="0 0 100 100" aria-hidden className="size-[1.7em] shrink-0">
        <path
          d="M50.00 4.00L63.47 17.47L82.53 17.47L82.53 36.53L96.00 50.00L82.53 63.47L82.53 82.53L63.47 82.53L50.00 96.00L36.53 82.53L17.47 82.53L17.47 63.47L4.00 50.00L17.47 36.53L17.47 17.47L36.53 17.47Z"
          fill={star}
          stroke={star}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M59.39 33.23A20 20 0 1 0 59.39 66.77"
          fill="none"
          stroke={letter}
          strokeWidth="9.5"
          strokeLinecap="round"
        />
        <circle cx="68" cy="50" r="6.5" fill="var(--brand-yellow)" />
      </svg>
      admincomptoir
    </span>
  );
}
