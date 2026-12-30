import { Gift } from "@/components/loyalty-card";
import { LogoSymbol } from "@/components/logo";
import { gridCells } from "@/lib/card-layout";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const PADDING = 8;
/** Sous cette taille, le logo serait illisible : le tampon devient un rond plein. */
const MIN_LOGO_CELL = 14;

/** La carte à tampons du client en petit, sans texte, posée debout sur le comptoir. */
export function StampCardMini({
  stamps,
  required,
  className,
}: {
  stamps: number;
  required: number;
  className?: string;
}) {
  const filled = Math.min(stamps, required);
  const ready = filled >= required;
  const { cells, cell, height } = gridCells(required + 1, 100 - 2 * PADDING, 24);
  const bottom = height + 2 * PADDING;
  const radius = cell * 0.41;
  return (
    <svg
      viewBox={`0 0 100 ${bottom}`}
      role="img"
      aria-label={`${plural(filled, "café")} sur ${required}`}
      className={cn("block shrink-0", className)}
    >
      <path d={`M0 ${bottom}V9Q0 0 9 0H91Q100 0 100 9V${bottom}Z`} fill="var(--brand-cream)" />
      {cells.map(({ x, y }, i) => (
        <g key={i} transform={`translate(${x + PADDING} ${y + PADDING})`}>
          {i === required ? (
            <>
              <circle
                r={radius}
                fill={ready ? "var(--brand-caramel)" : "none"}
                stroke="var(--logo-caramel)"
                strokeWidth={cell * 0.06}
              />
              <Gift size={cell * 0.45} color={ready ? "var(--logo-brown)" : "var(--logo-caramel)"} />
            </>
          ) : i < filled ? (
            <>
              <circle r={radius} fill="var(--primary)" />
              {cell >= MIN_LOGO_CELL && (
                <g transform={`scale(${(cell * 0.55) / 100})`}>
                  <LogoSymbol
                    leaf="var(--brand-cream)"
                    reward="var(--brand-caramel)"
                    bean="var(--brand-cream)"
                  />
                </g>
              )}
            </>
          ) : (
            <circle
              r={radius}
              fill="none"
              stroke="#BFA98C"
              strokeWidth={cell * 0.055}
              strokeDasharray={`${cell * 0.1} ${cell * 0.09}`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}
