import { useStore } from "../../store";

const PANGRAM = "The quick brown fox jumps over the lazy dog";
const NUMERALS = "0 1 2 3 4 5 6 7 8 9";

export function TypeSpecimen() {
  const typo = useStore((s) => s.config.typography);

  const fontStyle = (slot: "display" | "body" | "code") => {
    const cfg = typo[slot];
    const axes = Object.entries(cfg.axes)
      .map(([axis, val]) => `"${axis}" ${val}`)
      .join(", ");
    return {
      fontFamily: `"${cfg.family}", sans-serif`,
      fontWeight: cfg.weight,
      letterSpacing: `${cfg.letterSpacing}em`,
      fontVariationSettings: axes || undefined,
    };
  };

  const slots = [
    { id: "display" as const, label: "Display" },
    { id: "body" as const, label: "Body" },
    { id: "code" as const, label: "Code" },
  ];

  return (
    <section>
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-6">
        Type specimen
      </h2>
      <div className="divide-y divide-ink/8">
        {slots.map((slot) => {
          const cfg = typo[slot.id];
          return (
            <div key={slot.id} className="py-6 first:pt-0 last:pb-0">
              {/* Header row: slot label + metadata */}
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
                  {slot.label}
                </span>
                <span className="text-[10px] font-mono text-ink-muted/60">
                  {cfg.family} · {cfg.weight} · {cfg.letterSpacing === 0 ? "0em" : `${cfg.letterSpacing}em`}
                </span>
              </div>

              {/* Font name as the hero specimen — shows the typeface immediately */}
              <div
                style={{
                  ...fontStyle(slot.id),
                  fontSize: `${typo.baseSize * 2.5}px`,
                  lineHeight: 1.1,
                }}
                className="mb-2"
              >
                {cfg.family}
              </div>

              {/* Pangram at base size */}
              <div
                style={{ ...fontStyle(slot.id), fontSize: `${typo.baseSize}px`, lineHeight: `${cfg.lineHeight}px` }}
                className="text-ink-muted"
              >
                {PANGRAM}
              </div>

              {/* Numerals */}
              <div
                style={{ ...fontStyle(slot.id), fontSize: `${typo.baseSize * 1.25}px` }}
                className="mt-1"
              >
                {NUMERALS}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
