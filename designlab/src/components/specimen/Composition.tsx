import { useRef, useEffect, useMemo } from "react";
import { useStore } from "../../store";
import { renderMoire2D } from "../../lib/moire";
import { generatePalette, oklchToCss } from "../../lib/oklch";
import { loadFont } from "../../lib/fonts";

export function Composition() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moire = useStore((s) => s.config.moire);
  const color = useStore((s) => s.config.color);
  const typo = useStore((s) => s.config.typography);
  const compositionCfg = useStore((s) => s.config.composition);

  const palette = useMemo(() => generatePalette(color), [color]);

  useEffect(() => {
    void loadFont(compositionCfg.family);
  }, [compositionCfg.family]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background
    ctx.fillStyle = palette[palette.length - 1]
      ? oklchToCss(palette[palette.length - 1])
      : "#1a1a1a";
    ctx.fillRect(0, 0, w, h);

    // Moire background layer (faint)
    ctx.globalAlpha = 0.15;
    const layers = moire.layers.map((layer) => ({
      ...layer,
      color: palette[0] ? oklchToCss(palette[0]) : "#ffffff",
    }));
    renderMoire2D(ctx, w, h, layers);
    ctx.globalAlpha = 1;

    // Headline
    const displaySize =
      typo.baseSize * typo.scaleRatio * typo.scaleRatio * typo.scaleRatio;
    ctx.fillStyle = palette[0] ? oklchToCss(palette[0]) : "#ffffff";
    ctx.font = `${compositionCfg.weight} ${displaySize * 3}px "${compositionCfg.family}", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(compositionCfg.text, w / 2, h / 2);

    // Palette strip at bottom
    const stripH = 40;
    const stripY = h - stripH - 20;
    const swatchW = (w - 40 - (palette.length - 1) * 4) / palette.length;
    palette.forEach((swatch, i) => {
      ctx.fillStyle = oklchToCss(swatch);
      ctx.fillRect(20 + i * (swatchW + 4), stripY, swatchW, stripH);
    });
  }, [moire.layers, palette, typo, compositionCfg]);

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Composition
      </h2>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full rounded-lg"
      />
    </section>
  );
}
