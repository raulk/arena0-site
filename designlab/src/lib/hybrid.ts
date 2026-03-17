import type { OklchColor } from "../types";

// ─── Temporal moiré ──────────────────────────────────────────────────────────

/**
 * Renders the CA spacetime diagram and a rotated ghost copy of itself.
 * The interference between current and ghost creates moiré.
 */
export function renderTemporalMoire(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grid: boolean[][],     // full 1D CA spacetime [gen][cell]
  cellSize: number,
  rotationDeg: number,   // rotation of ghost layer (drives moiré beat)
  deltaRows: number,     // vertical offset (rows) of ghost
  liveColor: string,
  ghostColor: string,
  bgColor: string,
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return;

  const scaleX = width / (cols * cellSize);
  const scaleY = height / (rows * cellSize);
  const cw = Math.max(1, cellSize * scaleX);
  const ch = Math.max(1, cellSize * scaleY);

  // Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Layer 1: full spacetime diagram
  ctx.fillStyle = liveColor;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
  }

  // Layer 2: ghost — same pattern, rotated + vertically offset
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.translate(-width / 2, -height / 2 + deltaRows * ch);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = ghostColor;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ─── Dual CA ─────────────────────────────────────────────────────────────────

/**
 * Renders two CA spacetime diagrams as overlapping line fields.
 * grid1 cells → short horizontal strokes
 * grid2 cells → short diagonal strokes (45°)
 * Overlap creates visual moiré.
 */
export function renderDualCA(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grid1: boolean[][],
  grid2: boolean[][],
  cellSize: number,
  color1: string,
  color2: string,
  bgColor: string,
  rowOffset1 = 0,
  rowOffset2 = 0,
): void {
  const rows = Math.min(grid1.length, grid2.length);
  const cols = grid1[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return;

  const scaleX = width / (cols * cellSize);
  const scaleY = height / (rows * cellSize);
  const cw = Math.max(1, cellSize * scaleX);
  const ch = Math.max(1, cellSize * scaleY);
  const strokeLen = Math.max(cw, 2);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  ctx.lineWidth = Math.max(0.5, ch * 0.6);
  ctx.globalAlpha = 0.8;

  // CA1: horizontal strokes (scrolled by rowOffset1)
  ctx.strokeStyle = color1;
  ctx.beginPath();
  for (let r = 0; r < rows; r++) {
    const srcR = (r + rowOffset1) % grid1.length;
    for (let c = 0; c < cols; c++) {
      if (grid1[srcR][c]) {
        const x = c * cw + cw / 2;
        const y = r * ch + ch / 2;
        ctx.moveTo(x - strokeLen / 2, y);
        ctx.lineTo(x + strokeLen / 2, y);
      }
    }
  }
  ctx.stroke();

  // CA2: diagonal strokes (45°, scrolled by rowOffset2)
  ctx.strokeStyle = color2;
  ctx.beginPath();
  for (let r = 0; r < rows; r++) {
    const srcR = (r + rowOffset2) % grid2.length;
    for (let c = 0; c < cols; c++) {
      if (grid2[srcR][c]) {
        const x = c * cw + cw / 2;
        const y = r * ch + ch / 2;
        const d = strokeLen / 2;
        ctx.moveTo(x - d, y - d);
        ctx.lineTo(x + d, y + d);
      }
    }
  }
  ctx.stroke();

  ctx.globalAlpha = 1;
}

// ─── Phase field (Kuramoto) ───────────────────────────────────────────────────

export function initPhaseField(
  rows: number,
  cols: number,
  mode: "random" | "gradient" | "vortex",
): Float32Array {
  const phases = new Float32Array(rows * cols);
  const TWO_PI = 2 * Math.PI;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (mode === "random") {
        phases[i] = Math.random() * TWO_PI;
      } else if (mode === "gradient") {
        phases[i] = (c / cols) * TWO_PI;
      } else {
        // vortex: phase winds around center
        const dx = c - cols / 2;
        const dy = r - rows / 2;
        phases[i] = (Math.atan2(dy, dx) + TWO_PI) % TWO_PI;
      }
    }
  }
  return phases;
}

export function stepPhaseField(
  phases: Float32Array,
  rows: number,
  cols: number,
  coupling: number,
): Float32Array {
  const next = new Float32Array(phases.length);
  const TWO_PI = 2 * Math.PI;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const theta = phases[i];
      let sum = 0;
      // 4-neighbor Kuramoto coupling
      const neighbors = [
        ((r - 1 + rows) % rows) * cols + c,
        ((r + 1) % rows) * cols + c,
        r * cols + ((c - 1 + cols) % cols),
        r * cols + ((c + 1) % cols),
      ];
      for (const ni of neighbors) {
        sum += Math.sin(phases[ni] - theta);
      }
      next[i] = (theta + coupling * sum * 0.25 + TWO_PI) % TWO_PI;
    }
  }
  return next;
}

export function renderPhaseField(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  phases: Float32Array,
  rows: number,
  cols: number,
  palette: OklchColor[],
  oklchToCss: (c: OklchColor) => string,
  bgColor: string,
): void {
  if (phases.length === 0 || palette.length === 0) return;

  const cw = width / cols;
  const ch = height / rows;
  const TWO_PI = 2 * Math.PI;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const theta = phases[r * cols + c];
      // Brightness from cos²(theta) — creates moiré-like interference fringes
      const brightness = 0.5 + 0.5 * Math.cos(theta * 2); // ×2 doubles fringe frequency
      // Color from palette indexed by phase
      const pi = Math.floor((theta / TWO_PI) * palette.length) % palette.length;
      const base = palette[pi];
      if (!base) continue;
      // Modulate lightness by brightness
      const l = Math.max(0.05, Math.min(0.98, base.l * 0.4 + brightness * 0.6));
      ctx.fillStyle = oklchToCss({ ...base, l });
      ctx.fillRect(c * cw, r * ch, Math.ceil(cw), Math.ceil(ch));
    }
  }
}
