import { starSegments } from "@/lib/star";
import { cn } from "@/lib/utils";

export type StarColors = { filled: string; empty: string; ready: string };

const STAFF_COLORS: StarColors = {
  filled: "var(--primary)",
  empty: "var(--star-empty)",
  ready: "var(--brand-yellow)",
};

/** L'étoile du logo sert de carte : une part se remplit à chaque café. Pleine, elle devient jaune. */
export function LoyaltyStar({
  stamps,
  required,
  colors = STAFF_COLORS,
  justAdded = false,
  className,
  children,
}: {
  stamps: number;
  required: number;
  colors?: StarColors;
  /** Fait apparaître la dernière part avec un mouvement. */
  justAdded?: boolean;
  className?: string;
  /** Texte au centre. Sans lui, l'étoile est presque pleine, pour les petites tailles. */
  children?: React.ReactNode;
}) {
  const filled = Math.min(stamps, required);
  const ready = filled >= required;
  const gap = Math.min(children ? 2.5 : 3, 40 / required);
  return (
    <div className={cn("relative shrink-0", className)}>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${filled} cafés sur ${required}`} className="block">
        {starSegments(required, children ? 23 : 7).map((path, i) => (
          <path
            key={i}
            d={path}
            fill={i < filled ? (ready ? colors.ready : colors.filled) : colors.empty}
            stroke="var(--star-gap)"
            strokeWidth={gap}
            strokeLinejoin="round"
            className={cn(
              "origin-center transition-[fill] duration-500",
              justAdded && i === filled - 1 && "motion-safe:animate-star-pop",
            )}
          />
        ))}
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-content-center text-center" aria-hidden>
          {children}
        </div>
      )}
    </div>
  );
}

/** Nombre de cafés au centre d'une grande étoile. */
export function StarCount({ stamps, required }: { stamps: number; required: number }) {
  return (
    <p className="font-heading leading-none">
      <span className="block text-[4.5rem] leading-[0.85]">{stamps}</span>
      <span className="block text-xl opacity-75">sur {required}</span>
    </p>
  );
}
