import { useMemo } from "react";
import { useStore } from "../../store";

export function TypeScale() {
  const typo = useStore((s) => s.config.typography);

  const scale = useMemo(() => {
    const base = typo.baseSize;
    const r = typo.scaleRatio;
    return [
      { label: "Display", size: base * r * r * r, slot: "display" as const },
      { label: "H1", size: base * r * r, slot: "display" as const },
      { label: "H2", size: base * r, slot: "display" as const },
      { label: "Body", size: base, slot: "body" as const },
      { label: "Small", size: base / r, slot: "body" as const },
      { label: "Code", size: base * 0.875, slot: "code" as const },
    ];
  }, [typo.baseSize, typo.scaleRatio]);

  const fontStyle = (slot: "display" | "body" | "code") => {
    const cfg = typo[slot];
    const axes = Object.entries(cfg.axes)
      .map(([axis, val]) => `"${axis}" ${val}`)
      .join(", ");
    return {
      fontFamily: `"${cfg.family}", sans-serif`,
      fontWeight: cfg.weight,
      letterSpacing: `${cfg.letterSpacing}em`,
      lineHeight: `${cfg.lineHeight}px`,
      fontVariationSettings: axes || undefined,
    };
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        Type scale
      </h2>
      <div className="space-y-3">
        {scale.map((entry) => (
          <div key={entry.label} className="flex items-baseline gap-4">
            <span className="text-[10px] font-mono text-ink-muted w-16 flex-shrink-0">
              {entry.label}
              <br />
              {Math.round(entry.size)}px
            </span>
            <span style={{ ...fontStyle(entry.slot), fontSize: `${entry.size}px` }}>
              Provable programs for AI agents
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
