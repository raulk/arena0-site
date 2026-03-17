import { useMemo } from "react";
import { useStore } from "../../store";
import { generatePalette, oklchToHex, oklchToCss, contrastRatio } from "../../lib/oklch";
import type { OklchColor } from "../../types";

const WHITE: OklchColor = { l: 1, c: 0, h: 0 };
const BLACK: OklchColor = { l: 0, c: 0, h: 0 };

export function PaletteStrip() {
  const color = useStore((s) => s.config.color);
  const palette = useMemo(() => generatePalette(color), [color]);
  const setBackgroundSwatchIndex = useStore((s) => s.setBackgroundSwatchIndex);
  const backgroundSwatchIndex = useStore((s) => s.backgroundSwatchIndex);

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Palette
      </h2>
      <div className="flex gap-2">
        {palette.map((swatch, i) => {
          const hex = oklchToHex(swatch);
          const css = oklchToCss(swatch);
          const onWhite = contrastRatio(swatch, WHITE);
          const onBlack = contrastRatio(swatch, BLACK);

          return (
            <div key={i} className="flex-1 min-w-0">
              <div
                className={`aspect-square rounded-lg mb-2 cursor-pointer ${backgroundSwatchIndex === i ? "ring-2 ring-offset-1 ring-ink/40" : ""}`}
                style={{ backgroundColor: css }}
                onClick={() => setBackgroundSwatchIndex(backgroundSwatchIndex === i ? -1 : i)}
              />
              <div className="text-[10px] font-mono text-ink-muted space-y-0.5">
                <div className="truncate">{css}</div>
                <div>{hex}</div>
                <div>
                  {onWhite >= 4.5 ? "AA" : onWhite >= 3 ? "AA18" : "fail"}/w{" "}
                  {onBlack >= 4.5 ? "AA" : onBlack >= 3 ? "AA18" : "fail"}/b
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
