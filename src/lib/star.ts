const CENTER = 50;
const OUTER = 47;
/** Creux de l'étoile à 8 branches du logo : deux carrés superposés. */
const INNER = OUTER * 0.765;

/**
 * Découpe l'étoile en une part par café, dans un carré de 100 sur 100. La première part est en haut.
 * Sous 5 cafés, une part prend plusieurs branches : l'étoile garde toujours au moins 8 branches.
 */
export function starSegments(count: number, hole: number): string[] {
  const pointsPerSegment = count < 5 ? Math.ceil(8 / count) : 1;
  const points = count * pointsPerSegment;
  const step = (2 * Math.PI) / points;
  const start = -Math.PI / 2 - step / 2;

  // Toujours arrondi pareil : le serveur et le navigateur doivent écrire le même dessin.
  const at = (radius: number, position: number) => {
    const angle = start + position * step;
    return `${(CENTER + radius * Math.cos(angle)).toFixed(2)} ${(CENTER + radius * Math.sin(angle)).toFixed(2)}`;
  };

  return Array.from({ length: count }, (_, segment) => {
    const first = segment * pointsPerSegment;
    const middle = first + pointsPerSegment / 2;
    const last = first + pointsPerSegment;
    const edge = Array.from(
      { length: pointsPerSegment },
      (_, i) => `L${at(OUTER, first + i + 0.5)}L${at(INNER, first + i + 1)}`,
    ).join("");
    // Deux arcs : un seul ne peut pas faire le tour complet quand il n'y a qu'une part.
    return `M${at(hole, first)}L${at(INNER, first)}${edge}L${at(hole, last)}A${hole} ${hole} 0 0 0 ${at(hole, middle)}A${hole} ${hole} 0 0 0 ${at(hole, first)}Z`;
  });
}
