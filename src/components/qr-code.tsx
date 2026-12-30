import { encode } from "uqr";
import { cn } from "@/lib/utils";

/** Marge blanche demandée par la norme : sans elle, certains téléphones ne trouvent pas le code. */
const BORDER = 4;

/** Dessin du QR code : un carré par point noir. */
export function qrShape(value: string) {
  const { data, size } = encode(value, { ecc: "M", border: BORDER });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return { path, size };
}

export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const { path, size } = qrShape(value);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={cn("rounded-xl bg-white", className)}
    >
      <path d={path} fill="#000" />
    </svg>
  );
}
