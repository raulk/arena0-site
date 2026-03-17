import { useRef, useEffect, useMemo } from "react";
import { useStore } from "../../store";
import { renderMoire2D } from "../../lib/moire";
import { generatePalette, oklchToCss } from "../../lib/oklch";

export function MoireCanvas2D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moire = useStore((s) => s.config.moire);
  const color = useStore((s) => s.config.color);
  const palette = useMemo(() => generatePalette(color), [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frameId: number;
    const speed = moire.animationSpeed;

    const draw = (ts: number) => {
      const t = ts * 0.001 * speed;
      const layers = moire.layers.map((layer, i) => {
        const idx = palette.length - 1 - (i % palette.length);
        return { ...layer, color: palette[idx] ? oklchToCss(palette[idx]) : "#1a1a1a" };
      });
      renderMoire2D(ctx, canvas.width, canvas.height, layers, t);
      if (speed > 0) {
        frameId = requestAnimationFrame(draw);
      }
    };

    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, [moire.layers, moire.animationSpeed, palette]);

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Moire pattern
      </h2>
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="w-full rounded-lg border border-ink/5"
      />
    </section>
  );
}
