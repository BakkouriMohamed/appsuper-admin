const CENTER = 50;
const OUTER = 47;
/** Un grain ne dépasse pas cette largeur par rapport à sa longueur. */
const MAX_RATIO = 0.76;

export type Bean = { rx: number; ry: number; transform: string; crease: string };

const round = (value: number) => Number(value.toFixed(2));

/**
 * Pose un grain de café par café à gagner, en cercle, dans un carré de 100 sur 100.
 * Le premier grain est en haut. `hole` est le rayon du vide au centre.
 */
export function beanRing(count: number, hole: number): Bean[] {
  // Peu de grains : ils restent ronds et ne s'étirent pas jusqu'au centre.
  const length = Math.min(OUTER - hole, 30);
  const ry = round(length / 2);
  const radius = OUTER - length / 2;
  const slot = count > 2 ? radius * Math.sin(Math.PI / count) * 0.94 : Infinity;
  const rx = round(Math.min(ry * MAX_RATIO, slot));

  return Array.from({ length: count }, (_, i) => ({
    rx,
    ry,
    // Toujours arrondi pareil : le serveur et le navigateur doivent écrire le même dessin.
    transform: `rotate(${round((360 * i) / count)} ${CENTER} ${CENTER}) translate(${CENTER} ${round(CENTER - radius)})`,
    crease: `M0 ${-ry - 1}C${round(rx * 0.7)} ${round(-ry * 0.3)} ${round(-rx * 0.7)} ${round(ry * 0.3)} 0 ${ry + 1}`,
  }));
}
