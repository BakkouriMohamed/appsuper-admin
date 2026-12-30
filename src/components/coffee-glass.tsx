import { useId } from "react";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Hauteurs du café dans le dessin : verre vide et verre plein. */
const BOTTOM = 113;
const TOP = 40;
const FOAM = 7;

const INSIDE = "M18 30H82L75 110Q74.5 116 68 116H32Q25.5 116 25 110Z";

/** Un verre posé sur le comptoir, qui se remplit à chaque café. Plein, il fume. */
export function CoffeeGlass({
  stamps,
  required,
  className,
}: {
  stamps: number;
  required: number;
  className?: string;
}) {
  const clip = useId();
  const filled = Math.min(stamps, required);
  const ready = filled >= required;
  const step = (BOTTOM - TOP) / required;
  const level = Number((BOTTOM - step * filled).toFixed(2));
  return (
    <svg
      viewBox="0 0 100 120"
      role="img"
      aria-label={`${plural(filled, "café")} sur ${required}`}
      className={cn("block shrink-0", className)}
    >
      <clipPath id={clip}>
        <path d={INSIDE} />
      </clipPath>
      {ready && (
        <path
          d="M40 22q-6 -5 0 -10t0 -10M60 22q-6 -5 0 -10t0 -10"
          fill="none"
          stroke="var(--brand-cream)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
      )}
      <path d={INSIDE} fill="#2F705A" />
      {filled > 0 && (
        <g clipPath={`url(#${clip})`}>
          <rect y={level} width="100" height="120" fill="var(--brand-caramel)" />
          <rect y={level - FOAM / 2} width="100" height={FOAM} fill="var(--brand-cream)" />
        </g>
      )}
      <path
        d="M17 28L24 110Q24.5 117 32 117H68Q75.5 117 76 110L83 28"
        fill="none"
        stroke="var(--brand-cream)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
