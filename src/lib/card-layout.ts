export type Point = { x: number; y: number };

const round = (value: number) => Number(value.toFixed(2));

/** Nombre de colonnes pour ranger `count` cases (cafés + cadeau) sans qu'elles deviennent trop petites. */
export function gridColumns(count: number) {
  if (count <= 9) return Math.min(count, 3);
  if (count <= 16) return 4;
  if (count <= 25) return 5;
  if (count <= 36) return 6;
  return 8;
}

/** Tasses par étagère : cinq étagères au plus. */
export function shelfColumns(count: number) {
  if (count <= 4) return count;
  if (count <= 8) return Math.ceil(count / 2);
  if (count <= 15) return 5;
  if (count <= 24) return 6;
  return count <= 40 ? 8 : 10;
}

/** Cases d'une grille, ligne par ligne. La dernière ligne, incomplète, est centrée. */
export function gridCells(count: number, width: number, maxCell: number) {
  const columns = gridColumns(count);
  const cell = Math.min(width / columns, maxCell);
  const rows = Math.ceil(count / columns);
  const cells: Point[] = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    return {
      x: round(width / 2 + ((i % columns) - (inRow - 1) / 2) * cell),
      y: round((row + 0.5) * cell),
    };
  });
  return { cells, cell, height: round(rows * cell) };
}

/** Points d'un chemin qui serpente du bas vers le haut. */
export function trailPoints(count: number, width: number, maxCell: number) {
  const columns = gridColumns(count);
  const cellX = width / columns;
  const cell = Math.min(cellX, maxCell);
  const rows = Math.ceil(count / columns);
  const height = rows * cell;
  const points: Point[] = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const column = row % 2 === 0 ? i % columns : columns - 1 - (i % columns);
    const wave = (i % 2 === 0 ? 1 : -1) * cell * 0.09;
    return { x: round((column + 0.5) * cellX), y: round(height - (row + 0.5) * cell + wave) };
  });
  return { points, cell, height: round(height) };
}

/** Courbe qui passe par tous les points. */
export function smoothPath(points: Point[]) {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  return points.slice(0, -1).reduce((path, b, i) => {
    const [a, c, d] = [at(i - 1), at(i + 1), at(i + 2)];
    return `${path}C${round(b.x + (c.x - a.x) / 6)} ${round(b.y + (c.y - a.y) / 6)} ${round(c.x - (d.x - b.x) / 6)} ${round(c.y - (d.y - b.y) / 6)} ${c.x} ${c.y}`;
  }, `M${points[0].x} ${points[0].y}`);
}
