import { Gift } from "@/components/loyalty-card";
import { LogoSymbol } from "@/components/logo";
import { gridCells } from "@/lib/card-layout";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const PADDING = 8;
/** Sous cette taille, le logo serait illisible : le tampon devient un rond plein. */
const MIN_LOGO_CELL = 14;

/**
 * La carte à tampons du client en petit, sans texte.
 * `standing` la pose debout sur le comptoir de l'accueil ; sinon, c'est une carte entière avec des tampons
 * simples, pour les listes.
 */
export function StampCardMini({
  stamps,
  required,
  standing = false,
  className,
}: {
  stamps: number;
  required: number;
  standing?: boolean;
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
      {standing ? (
        <path d={`M0 ${bottom}V9Q0 0 9 0H91Q100 0 100 9V${bottom}Z`} fill="var(--brand-cream)" />
      ) : (
        <rect
          x="1"
          y="1"
          width="98"
          height={bottom - 2}
          rx="10"
          fill="var(--brand-cream)"
          stroke="#E4D3B4"
          strokeWidth="2"
        />
      )}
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
              {standing && cell >= MIN_LOGO_CELL && (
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
