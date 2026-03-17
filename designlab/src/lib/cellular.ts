export function evolve1D(
  rule: number,
  width: number,
  generations: number,
  initial?: boolean[],
): boolean[][] {
  const grid: boolean[][] = [];
  const first =
    initial ?? Array.from({ length: width }, (_, i) => i === Math.floor(width / 2));
  grid.push([...first]);

  const ruleBits = Array.from({ length: 8 }, (_, i) => Boolean(rule & (1 << i)));

  for (let g = 1; g < generations; g++) {
    const prev = grid[g - 1];
    const next = new Array<boolean>(width);
    for (let i = 0; i < width; i++) {
      const left = prev[(i - 1 + width) % width] ? 1 : 0;
      const center = prev[i] ? 1 : 0;
      const right = prev[(i + 1) % width] ? 1 : 0;
      const index = (left << 2) | (center << 1) | right;
      next[i] = ruleBits[index];
    }
    grid.push(next);
  }

  return grid;
}

export function evolve2D(
  width: number,
  height: number,
  generations: number,
  birthRule: number[],
  survivalRule: number[],
  initial?: boolean[][],
): boolean[][][] {
  const grids: boolean[][][] = [];

  const first =
    initial ??
    Array.from({ length: height }, () =>
      Array.from({ length: width }, () => Math.random() > 0.7),
    );
  grids.push(first.map((row) => [...row]));

  for (let g = 1; g < generations; g++) {
    const prev = grids[g - 1];
    const next = Array.from({ length: height }, () => new Array<boolean>(width).fill(false));

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let neighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dy === 0 && dx === 0) continue;
            const ny = (y + dy + height) % height;
            const nx = (x + dx + width) % width;
            if (prev[ny][nx]) neighbors++;
          }
        }
        if (prev[y][x]) {
          next[y][x] = survivalRule.includes(neighbors);
        } else {
          next[y][x] = birthRule.includes(neighbors);
        }
      }
    }
    grids.push(next);
  }

  return grids;
}
