import { useId } from "react";
import { LogoSymbol } from "@/components/logo";
import type { CardDesign } from "@/config/card-designs";
import { gridCells, shelfColumns, smoothPath, trailPoints } from "@/lib/card-layout";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const GREEN = "#11553C";
const CREAM = "#FBF3E4";
const CARAMEL = "#E39A3F";
const DARK_CARAMEL = "#C27121";
const BROWN = "#4A2010";
const INK = "#0C3426";

/** Largeur des dessins, en unités SVG. */
const WIDTH = 310;
/** Au-delà, une barre continue remplace un trait par café. */
const MAX_SEGMENTS = 20;
/** Les tampons sont un peu penchés, comme posés à la main. */
const TILTS = [-8, 6, -4, 9, -7, 4, -10, 7];

export type LoyaltyCardData = {
  cafe: string;
  client: string;
  /** Code public, sans la fin secrète. */
  code: string;
  stamps: number;
  required: number;
  reward: string;
};

type Counted = { stamps: number; required: number };

/**
 * La carte de fidélité du client, avec le dessin choisi par le gérant.
 * `qr` est le QR code et son texte : le ticket le met sur la carte, les autres dessins dans un cadre dessous.
 * `children` se place entre la carte et ce cadre. `preview` sert aux petits aperçus des Réglages.
 */
export function LoyaltyCard({
  design,
  card,
  qr,
  preview = false,
  children,
}: {
  design: CardDesign;
  card: LoyaltyCardData;
  qr?: React.ReactNode;
  preview?: boolean;
  children?: React.ReactNode;
}) {
  const stamps = Math.min(card.stamps, card.required);
  const props = { ...card, stamps, preview };
  return (
    <>
      {design === "ticket" ? <TicketCard {...props} qr={qr} /> : <SimpleCard {...props} design={design} />}
      {children}
      {qr && design !== "ticket" && (
        <section className="grid justify-items-center gap-3 rounded-panel bg-white p-5 text-center">
          {qr}
        </section>
      )}
    </>
  );
}

type CardProps = LoyaltyCardData & { preview: boolean };

const LOOKS = {
  tampons: { background: CREAM, color: BROWN },
  remplit: { background: GREEN, color: CREAM },
  chiffre: { background: CARAMEL, color: BROWN },
  chemin: { background: GREEN, color: CREAM },
  etageres: { background: BROWN, color: CREAM },
};

function SimpleCard({ design, ...card }: CardProps & { design: Exclude<CardDesign, "ticket"> }) {
  const { stamps, required } = card;
  const counted = { stamps, required };
  const left = design === "chiffre";
  return (
    <section
      className={cn("relative grid gap-5 overflow-hidden rounded-panel p-6", !left && "text-center")}
      style={LOOKS[design]}
    >
      {left && (
        <svg viewBox="-50 -50 100 100" aria-hidden className="absolute top-12 -right-24 size-80">
          <LogoSymbol leaf="#EDB064" reward="#EDB064" bean="#EDB064" />
        </svg>
      )}
      <CafeName {...card} />
      {design === "tampons" && <Stamps {...counted} />}
      {design === "remplit" && <FillingBean {...counted} />}
      {design === "chiffre" && (
        <p
          role="img"
          aria-label={countLabel(counted)}
          className="relative font-heading text-[16rem] leading-[0.8] tracking-tight"
        >
          {stamps}
        </p>
      )}
      {design === "chemin" && <Trail {...counted} />}
      {design === "etageres" && <Shelves {...counted} />}
      {design === "remplit" ? (
        <div className="flex items-end justify-between gap-4 text-right">
          <p aria-hidden className="shrink-0 font-heading text-6xl leading-[0.85]">
            {stamps}
            <span className="text-3xl"> / {required}</span>
          </p>
          <Remaining {...card} />
        </div>
      ) : (
        <Remaining {...card} />
      )}
      {left && <Segments {...counted} />}
      <Owner {...card} />
    </section>
  );
}

const countLabel = ({ stamps, required }: Counted) => `${plural(stamps, "café")} sur ${required}`;

/** Dans un aperçu, le nom n'est pas un titre de la page. */
function CafeName({ cafe, preview, className }: CardProps & { className?: string }) {
  const Tag = preview ? "p" : "h1";
  return (
    <Tag className={cn("relative font-heading text-4xl leading-none text-balance break-words", className)}>
      {cafe}
    </Tag>
  );
}

function Remaining({ stamps, required, reward }: CardProps) {
  const remaining = required - stamps;
  return (
    <div className="relative grid min-w-0 gap-1">
      <p className="font-heading text-3xl leading-none text-balance break-words">
        {remaining === 0 ? reward : `Encore ${plural(remaining, "café")}`}
      </p>
      <p className="text-balance break-words">
        {remaining === 0 ? "Récompense prête\u00a0: montre ta carte" : `avant\u00a0: ${reward}`}
      </p>
    </div>
  );
}

function Owner({ client, code }: CardProps) {
  return (
    <div className="relative flex justify-between gap-4 text-sm">
      <p className="min-w-0 truncate">{client}</p>
      <p className="shrink-0">{code}</p>
    </div>
  );
}

/** Un grain de café centré sur 0,0. `gap` est la couleur du fond, qui dessine le sillon. */
function Bean({ size, fill, gap }: { size: number; fill: string; gap: string }) {
  const [rx, ry] = [size * 0.38, size * 0.5];
  return (
    <>
      <ellipse rx={rx} ry={ry} fill={fill} />
      <path
        d={`M0 ${-ry - 1}C${rx * 0.7} ${-ry * 0.3} ${-rx * 0.7} ${ry * 0.3} 0 ${ry + 1}`}
        fill="none"
        stroke={gap}
        strokeWidth={size * 0.085}
      />
    </>
  );
}

/** Le cadeau, centré sur 0,0. */
export function Gift({ size, color }: { size: number; color: string }) {
  return (
    <g
      transform={`scale(${size / 24}) translate(-12 -12)`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
    </g>
  );
}

function Drawing({ height, children, ...counted }: Counted & { height: number; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={countLabel(counted)}
      className="block w-full"
    >
      {children}
    </svg>
  );
}

/** Les tampons numérotés et le cadeau, sur fond crème. */
export function Stamps({ stamps, required }: Counted) {
  const { cells, cell, height } = gridCells(required + 1, WIDTH, 103);
  const radius = cell * 0.42;
  const ready = stamps >= required;
  return (
    <Drawing stamps={stamps} required={required} height={height}>
      {cells.map(({ x, y }, i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {i === required ? (
            <>
              <circle
                r={radius}
                fill={ready ? CARAMEL : "none"}
                stroke={DARK_CARAMEL}
                strokeWidth={Math.max(1.5, cell * 0.03)}
              />
              <Gift size={cell * 0.4} color={ready ? BROWN : DARK_CARAMEL} />
            </>
          ) : i < stamps ? (
            <>
              <circle r={radius} fill={GREEN} />
              <g transform={`rotate(${TILTS[i % TILTS.length]}) scale(${(cell * 0.56) / 100})`}>
                <LogoSymbol leaf={CREAM} reward={CARAMEL} bean={CREAM} />
              </g>
            </>
          ) : (
            <>
              <circle
                r={radius - 1}
                fill="none"
                stroke="#BFA98C"
                strokeWidth={Math.max(1.2, cell * 0.024)}
                strokeDasharray={`${cell * 0.06} ${cell * 0.06}`}
              />
              <text
                y={cell * 0.1}
                textAnchor="middle"
                fill="#7D6147"
                fontSize={cell * 0.3}
                className="font-heading"
              >
                {i + 1}
              </text>
            </>
          )}
        </g>
      ))}
    </Drawing>
  );
}

/** Le symbole du logo se remplit du bas vers le haut. */
function FillingBean({ stamps, required }: Counted) {
  const clip = useId();
  // Le symbole va de -50 à 50 : le niveau dépasse le haut quand la carte est pleine.
  const level = stamps >= required ? -60 : 50 - (100 * stamps) / required;
  return (
    <svg
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={countLabel({ stamps, required })}
      className="mx-auto block w-full max-w-60"
    >
      <clipPath id={clip}>
        <path d={`M-50 ${level}q12.5 -5 25 0t25 0t25 0t25 0V60H-50Z`} />
      </clipPath>
      <g opacity="0.16">
        <LogoSymbol leaf={CREAM} reward={CREAM} bean={CREAM} />
      </g>
      {stamps > 0 && (
        <g clipPath={`url(#${clip})`}>
          <LogoSymbol leaf={CREAM} reward={CARAMEL} bean={CREAM} />
        </g>
      )}
    </svg>
  );
}

function Segments({ stamps, required }: Counted) {
  const empty = "rgb(74 32 16 / 0.2)";
  if (required > MAX_SEGMENTS) {
    return (
      <div aria-hidden className="relative h-4 overflow-hidden rounded-full" style={{ background: empty }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${(100 * stamps) / required}%`, background: BROWN }}
        />
      </div>
    );
  }
  return (
    <div aria-hidden className={cn("relative flex", required > 12 ? "gap-1" : "gap-1.5")}>
      {Array.from({ length: required }, (_, i) => (
        <div key={i} className="h-4 flex-1 rounded-full" style={{ background: i < stamps ? BROWN : empty }} />
      ))}
    </div>
  );
}

function Trail({ stamps, required }: Counted) {
  const { points, cell, height } = trailPoints(required + 1, WIDTH, 92);
  const ready = stamps >= required;
  const gift = points[required];
  return (
    <Drawing stamps={stamps} required={required} height={height}>
      <path
        d={smoothPath(points)}
        fill="none"
        stroke="#2F705A"
        strokeWidth={cell * 0.12}
        strokeLinecap="round"
      />
      {points.slice(0, required).map(({ x, y }, i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={cell * 0.31} fill={GREEN} />
          <g transform={`rotate(${TILTS[i % TILTS.length] * 2.5})`}>
            <Bean size={cell * 0.54} fill={i < stamps ? CARAMEL : "#3C7E67"} gap={GREEN} />
          </g>
          {i === stamps - 1 && !ready && (
            <circle r={cell * 0.35} fill="none" stroke={CREAM} strokeWidth={cell * 0.033} />
          )}
        </g>
      ))}
      <g transform={`translate(${gift.x} ${gift.y})`}>
        <circle r={cell * 0.42} fill={ready ? CARAMEL : CREAM} />
        <Gift size={cell * 0.45} color={BROWN} />
      </g>
    </Drawing>
  );
}

function Cup({ full }: { full: boolean }) {
  if (!full) {
    return (
      <g fill="none" stroke="#B48A6D" strokeWidth="2.5">
        <path d="M21 -20h4a8 8 0 0 1 0 15h-9" />
        <path d="M-23 -27H21V-18A22 17 0 0 1 6 -1.500H-8A22 17 0 0 1 -23 -18Z" />
      </g>
    );
  }
  return (
    <>
      <path
        d="M-9 -36q-6 -7 0 -14M5 -36q-6 -7 0 -14"
        fill="none"
        stroke={CREAM}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path d="M20 -20h5a8 8 0 0 1 0 16h-9" fill="none" stroke={CREAM} strokeWidth="5" />
      <path d="M-24 -28H22V-18A23 18 0 0 1 6 0H-8A23 18 0 0 1 -24 -18Z" fill={CREAM} />
      <path d="M-24 -28H22V-20H-24Z" fill={CARAMEL} />
    </>
  );
}

function Shelves({ stamps, required }: Counted) {
  const columns = shelfColumns(required);
  const rows = Math.ceil(required / columns);
  const slot = Math.min(WIDTH / columns, 90);
  const scale = slot / 62;
  const board = Math.max(5, 7 * scale);
  const rowHeight = 56 * scale + board + 10 * scale;
  const start = (WIDTH - slot * columns) / 2;
  return (
    <Drawing stamps={stamps} required={required} height={Math.ceil(rows * rowHeight)}>
      {Array.from({ length: rows }, (_, row) => (
        <rect
          key={row}
          y={(row + 1) * rowHeight - board}
          width={WIDTH}
          height={board}
          rx={board / 2}
          fill={CARAMEL}
        />
      ))}
      {Array.from({ length: required }, (_, i) => (
        <g
          key={i}
          transform={`translate(${start + ((i % columns) + 0.41) * slot} ${(Math.floor(i / columns) + 1) * rowHeight - board}) scale(${scale})`}
        >
          <Cup full={i < stamps} />
        </g>
      ))}
    </Drawing>
  );
}

function TicketCard({ qr, ...card }: CardProps & { qr?: React.ReactNode }) {
  const { stamps, required } = card;
  const ready = stamps >= required;
  const columns = required <= 10 ? Math.max(required, 6) : 10;
  const slot = WIDTH / columns;
  const rowHeight = slot * 1.15;
  const start = (WIDTH - Math.min(required, columns) * slot) / 2;
  return (
    <section className="overflow-hidden rounded-panel bg-white" style={{ color: INK }}>
      <div
        className="flex items-center justify-between gap-4 px-6 py-5"
        style={{ background: GREEN, color: CREAM }}
      >
        <CafeName {...card} className="min-w-0" />
        <svg viewBox="-50 -50 100 100" aria-hidden className="size-12 shrink-0">
          <LogoSymbol leaf={CREAM} reward={CARAMEL} bean={CREAM} />
        </svg>
      </div>
      <div className="grid gap-4 p-6">
        <Drawing stamps={stamps} required={required} height={Math.ceil(required / columns) * rowHeight}>
          {Array.from({ length: required }, (_, i) => (
            <g
              key={i}
              transform={`translate(${start + ((i % columns) + 0.5) * slot} ${(Math.floor(i / columns) + 0.5) * rowHeight}) rotate(18)`}
            >
              <Bean
                size={slot * 0.98}
                fill={ready ? DARK_CARAMEL : i < stamps ? GREEN : "#CFDFD6"}
                gap="#FFFFFF"
              />
            </g>
          ))}
        </Drawing>
        <div className="flex items-end justify-between gap-4">
          <Remaining {...card} />
          <p aria-hidden className="shrink-0">
            {stamps} sur {required}
          </p>
        </div>
      </div>
      {qr && (
        <>
          <div aria-hidden className="relative mx-6 border-t-3 border-dashed border-[#BFD0C6]">
            <span
              className="absolute -top-4 -left-10 size-7 rounded-full"
              style={{ background: "#E7EFE9" }}
            />
            <span
              className="absolute -top-4 -right-10 size-7 rounded-full"
              style={{ background: "#E7EFE9" }}
            />
          </div>
          <div className="grid justify-items-center gap-3 px-6 pt-6 text-center">{qr}</div>
        </>
      )}
      <div className="p-6 pt-5 text-muted-foreground">
        <Owner {...card} />
      </div>
    </section>
  );
}
