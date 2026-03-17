import { useRef, useEffect, useMemo } from "react";
import { useStore } from "../../store";
import { evolve1D, evolve2D } from "../../lib/cellular";
import { generatePalette, oklchToCss } from "../../lib/oklch";

export function CellularCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ca = useStore((s) => s.config.ca);
  const color = useStore((s) => s.config.color);

  const palette = useMemo(() => generatePalette(color), [color]);
  const aliveColor = palette[palette.length - 1] ? oklchToCss(palette[palette.length - 1]) : "#1a1a1a";
  const deadColor = palette[0] ? oklchToCss(palette[0]) : "#f0f0eb";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId: number;

    if (ca.mode === "1d") {
      const cols = Math.floor(canvas.width / ca.cellSize);
      const grid = evolve1D(ca.rule, cols, ca.generations);
      canvas.height = ca.generations * ca.cellSize;

      const drawRows = (upTo: number) => {
        ctx.fillStyle = deadColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < upTo && y < grid.length; y++) {
          for (let x = 0; x < grid[y].length; x++) {
            if (grid[y][x]) {
              ctx.fillStyle = aliveColor;
              ctx.fillRect(x * ca.cellSize, y * ca.cellSize, ca.cellSize, ca.cellSize);
            }
          }
        }
      };

      if (ca.animationSpeed === 0) {
        drawRows(grid.length);
        return;
      }

      const rowsPerMs = (ca.animationSpeed * 15) / 1000;
      let revealed = 0;
      let lastTs = 0;

      const animate = (ts: number) => {
        const delta = ts - lastTs;
        lastTs = ts;
        revealed += delta * rowsPerMs;
        if (revealed > grid.length) revealed = 0;
        drawRows(Math.floor(revealed));
        frameId = requestAnimationFrame(animate);
      };
      frameId = requestAnimationFrame((ts) => { lastTs = ts; frameId = requestAnimationFrame(animate); });

    } else {
      // 2D mode — ca.seed is in the dependency array to force re-randomization
      const cols = Math.floor(canvas.width / ca.cellSize);
      const rows = Math.floor(canvas.height / ca.cellSize);
      const grids = evolve2D(cols, rows, ca.generations, ca.birthRule, ca.survivalRule);

      const drawGen = (g: number) => {
        const gen = grids[g] ?? grids[grids.length - 1];
        ctx.fillStyle = deadColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < gen.length; y++) {
          for (let x = 0; x < gen[y].length; x++) {
            if (gen[y][x]) {
              ctx.fillStyle = aliveColor;
              ctx.fillRect(x * ca.cellSize, y * ca.cellSize, ca.cellSize, ca.cellSize);
            }
          }
        }
      };

      if (ca.animationSpeed === 0) {
        drawGen(grids.length - 1);
        return;
      }

      const genPerMs = (ca.animationSpeed * 8) / 1000;
      let currentGen = 0;
      let lastTs = 0;

      const animate = (ts: number) => {
        const delta = ts - lastTs;
        lastTs = ts;
        currentGen += delta * genPerMs;
        if (currentGen >= grids.length) currentGen = 0;
        drawGen(Math.floor(currentGen));
        frameId = requestAnimationFrame(animate);
      };
      frameId = requestAnimationFrame((ts) => { lastTs = ts; frameId = requestAnimationFrame(animate); });
    }

    return () => cancelAnimationFrame(frameId);
  }, [ca, aliveColor, deadColor]);

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Cellular automata
      </h2>
      <canvas
        ref={canvasRef}
        width={800}
        height={400}
        className="w-full rounded-lg border border-ink/5"
      />
    </section>
  );
}
