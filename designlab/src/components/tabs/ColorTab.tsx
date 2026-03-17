import { useStore } from "../../store";
import { HueWheel } from "../shared/HueWheel";
import { Slider } from "../shared/Slider";
import type { HarmonyMode } from "../../types";

const HARMONY_MODES: { value: HarmonyMode; label: string }[] = [
  { value: "analogous", label: "Analogous" },
  { value: "complementary", label: "Complementary" },
  { value: "triadic", label: "Triadic" },
  { value: "tetradic", label: "Tetradic" },
  { value: "split-complementary", label: "Split-complementary" },
];

export function ColorTab() {
  const color = useStore((s) => s.config.color);
  const setColor = useStore((s) => s.setColor);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-center">
        <HueWheel hue={color.baseHue} onChange={(h) => setColor({ baseHue: h })} />
      </div>

      <div>
        <label className="text-xs text-ink-muted block mb-1">Harmony</label>
        <select
          value={color.harmony}
          onChange={(e) => setColor({ harmony: e.target.value as HarmonyMode })}
          className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
        >
          {HARMONY_MODES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <Slider
        label="Swatch count"
        value={color.swatchCount}
        min={3}
        max={12}
        onChange={(v) => setColor({ swatchCount: v })}
      />

      <Slider
        label="Chroma min"
        value={color.chromaRange[0]}
        min={0}
        max={0.4}
        step={0.01}
        onChange={(v) => setColor({ chromaRange: [v, color.chromaRange[1]] })}
        format={(v) => v.toFixed(2)}
      />

      <Slider
        label="Chroma max"
        value={color.chromaRange[1]}
        min={0}
        max={0.4}
        step={0.01}
        onChange={(v) => setColor({ chromaRange: [color.chromaRange[0], v] })}
        format={(v) => v.toFixed(2)}
      />

      <Slider
        label="Lightness curve"
        value={color.lightnessCurve.control}
        min={0.1}
        max={0.9}
        step={0.01}
        onChange={(v) => setColor({ lightnessCurve: { ...color.lightnessCurve, control: v } })}
        format={(v) => `L ${v.toFixed(2)}`}
      />

      <button
        onClick={() => setColor({ seed: Date.now(), baseHue: Math.random() * 360 })}
        className="px-3 py-2 text-xs font-medium bg-surface border border-ink/10 rounded-md hover:bg-ink/5 transition-colors"
      >
        Randomize palette
      </button>
    </div>
  );
}
