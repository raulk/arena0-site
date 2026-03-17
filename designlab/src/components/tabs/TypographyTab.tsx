import { useStore } from "../../store";
import { FontSearch } from "../shared/FontSearch";
import { Slider } from "../shared/Slider";
import { getFontMeta } from "../../lib/fonts";
import type { FontSlotConfig, FontMeta } from "../../types";

type Slot = "display" | "body" | "code";

const SLOTS: { id: Slot; label: string }[] = [
  { id: "display", label: "Display" },
  { id: "body", label: "Body" },
  { id: "code", label: "Code" },
];

const SCALE_PRESETS = [
  { value: 1.067, label: "Minor second" },
  { value: 1.125, label: "Major second" },
  { value: 1.2, label: "Minor third" },
  { value: 1.25, label: "Major third" },
  { value: 1.333, label: "Perfect fourth" },
  { value: 1.414, label: "Aug. fourth" },
  { value: 1.5, label: "Perfect fifth" },
  { value: 1.618, label: "Golden ratio" },
];

const FINE_STEP_AXES = new Set(["MONO", "CASL", "CRSV", "WONK"]);

function SlotEditor({ slot, config }: { slot: Slot; config: FontSlotConfig }) {
  const setTypography = useStore((s) => s.setTypography);
  const meta: FontMeta | undefined = getFontMeta(config.family);

  const update = (patch: Partial<FontSlotConfig>) => {
    setTypography({ [slot]: { ...config, ...patch } });
  };

  return (
    <div className="flex flex-col gap-3 pb-4 border-b border-ink/5 last:border-0">
      <FontSearch
        label={slot.charAt(0).toUpperCase() + slot.slice(1)}
        value={config.family}
        onChange={(family, fontMeta) => {
          const axes: Record<string, number> = {};
          if (fontMeta?.axes) {
            for (const [axis, [min, max]] of Object.entries(fontMeta.axes)) {
              if (axis === "wght") continue;
              axes[axis] = (min + max) / 2;
            }
          }
          update({ family, axes });
        }}
      />
      <Slider
        label="Weight"
        value={config.weight}
        min={meta?.axes?.wght?.[0] ?? 100}
        max={meta?.axes?.wght?.[1] ?? 900}
        step={1}
        onChange={(v) => update({ weight: v })}
      />
      <Slider
        label="Letter spacing"
        value={config.letterSpacing}
        min={-0.1}
        max={0.2}
        step={0.005}
        onChange={(v) => update({ letterSpacing: v })}
        format={(v) => `${v.toFixed(3)}em`}
      />
      <Slider
        label="Line height"
        value={config.lineHeight}
        min={12}
        max={80}
        step={1}
        onChange={(v) => update({ lineHeight: v })}
        format={(v) => `${v}px`}
      />
      {meta?.axes &&
        Object.entries(meta.axes)
          .filter(([axis]) => axis !== "wght")
          .map(([axis, [min, max]]) => (
            <Slider
              key={axis}
              label={axis}
              value={config.axes[axis] ?? (min + max) / 2}
              min={min}
              max={max}
              step={FINE_STEP_AXES.has(axis) ? 0.01 : 1}
              onChange={(v) => update({ axes: { ...config.axes, [axis]: v } })}
              format={(v) =>
                FINE_STEP_AXES.has(axis) ? v.toFixed(2) : v.toFixed(0)
              }
            />
          ))}
    </div>
  );
}

export function TypographyTab() {
  const typography = useStore((s) => s.config.typography);
  const setTypography = useStore((s) => s.setTypography);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Slider
          label="Base size"
          value={typography.baseSize}
          min={12}
          max={24}
          step={1}
          onChange={(v) => setTypography({ baseSize: v })}
          format={(v) => `${v}px`}
        />
        <div>
          <label className="text-xs text-ink-muted block mb-1">
            Scale ratio
          </label>
          <select
            value={typography.scaleRatio}
            onChange={(e) => setTypography({ scaleRatio: Number(e.target.value) })}
            className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
          >
            {SCALE_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label} ({p.value})
              </option>
            ))}
          </select>
        </div>
      </div>

      {SLOTS.map((s) => (
        <SlotEditor key={s.id} slot={s.id} config={typography[s.id]} />
      ))}
    </div>
  );
}
