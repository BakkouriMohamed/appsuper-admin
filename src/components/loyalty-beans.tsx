import { beanRing } from "@/lib/beans";
import { cn } from "@/lib/utils";

export type BeanColors = { filled: string; empty: string; ready: string };

const STAFF_COLORS: BeanColors = {
  filled: "var(--primary)",
  empty: "var(--bean-empty)",
  ready: "var(--brand-caramel)",
};

/** Un cercle de grains, comme celui du logo : un grain se remplit à chaque café. Complet, il devient caramel. */
export function LoyaltyBeans({
  stamps,
  required,
  colors = STAFF_COLORS,
  justAdded = false,
  className,
  children,
}: {
  stamps: number;
  required: number;
  colors?: BeanColors;
  /** Fait apparaître le dernier grain avec un mouvement. */
  justAdded?: boolean;
  className?: string;
  /** Texte au centre. Sans lui, les grains sont plus longs, pour les petites tailles. */
  children?: React.ReactNode;
}) {
  const filled = Math.min(stamps, required);
  const ready = filled >= required;
  return (
    <div className={cn("relative shrink-0", className)}>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${filled} cafés sur ${required}`} className="block">
        {beanRing(required, children ? 23 : 16).map((bean, i) => (
          <g key={i} transform={bean.transform}>
            <g className={cn(justAdded && i === filled - 1 && "motion-safe:animate-bean-pop")}>
              <ellipse
                rx={bean.rx}
                ry={bean.ry}
                fill={i < filled ? (ready ? colors.ready : colors.filled) : colors.empty}
                className="transition-[fill] duration-500"
              />
              <path
                d={bean.crease}
                fill="none"
                stroke="var(--bean-gap)"
                strokeWidth={Math.min(2.4, bean.rx * 0.3)}
              />
            </g>
          </g>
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

/** Nombre de cafés au centre du grand cercle. */
export function CoffeeCount({ stamps, required }: { stamps: number; required: number }) {
  return (
    <p className="font-heading leading-none">
      <span className="block text-[4.5rem] leading-[0.85]">{stamps}</span>
      <span className="block text-xl opacity-75">sur {required}</span>
    </p>
  );
}
