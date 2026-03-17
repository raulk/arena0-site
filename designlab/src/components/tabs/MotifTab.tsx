import { useStore } from "../../store";
import { Slider } from "../shared/Slider";
import { FontSearch } from "../shared/FontSearch";
import type { MoirePatternType, MoireMesh, HybridMode, PhaseInitMode } from "../../types";

const CA_PRESETS = [
  { rule: 30, label: "Rule 30" },
  { rule: 90, label: "Rule 90" },
  { rule: 110, label: "Rule 110" },
  { rule: 150, label: "Rule 150" },
  { rule: 184, label: "Rule 184" },
];

export function MotifTab() {
  const ca = useStore((s) => s.config.ca);
  const moire = useStore((s) => s.config.moire);
  const composition = useStore((s) => s.config.composition);
  const hybrid = useStore((s) => s.config.hybrid);
  const setCa = useStore((s) => s.setCa);
  const setMoire = useStore((s) => s.setMoire);
  const setComposition = useStore((s) => s.setComposition);
  const setHybrid = useStore((s) => s.setHybrid);
  const resetCaSeed = useStore((s) => s.resetCaSeed);
  const randomizeMoire = useStore((s) => s.randomizeMoire);

  return (
    <div className="flex flex-col gap-6">
      {/* Cellular Automata */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Cellular automata
        </h3>

        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => setCa({ mode: "1d" })}
              className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${
                ca.mode === "1d" ? "bg-ink text-surface border-ink" : "border-ink/10 hover:bg-ink/5"
              }`}
            >
              1D
            </button>
            <button
              onClick={() => setCa({ mode: "2d" })}
              className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${
                ca.mode === "2d" ? "bg-ink text-surface border-ink" : "border-ink/10 hover:bg-ink/5"
              }`}
            >
              2D
            </button>
          </div>

          {ca.mode === "1d" && (
            <>
              <Slider
                label="Rule"
                value={ca.rule}
                min={0}
                max={255}
                onChange={(v) => setCa({ rule: v })}
              />
              <div className="flex gap-1 flex-wrap">
                {CA_PRESETS.map((p) => (
                  <button
                    key={p.rule}
                    onClick={() => setCa({ rule: p.rule })}
                    className={`px-2 py-1 text-xs rounded border transition-colors ${
                      ca.rule === p.rule ? "bg-ink text-surface" : "border-ink/10 hover:bg-ink/5"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <Slider
            label="Cell size"
            value={ca.cellSize}
            min={1}
            max={16}
            onChange={(v) => setCa({ cellSize: v })}
            format={(v) => `${v}px`}
          />
          <Slider
            label="Generations"
            value={ca.generations}
            min={10}
            max={300}
            onChange={(v) => setCa({ generations: v })}
          />

          {ca.mode === "2d" && (
            <>
              {/* Birth / survival presets */}
              <div>
                <label className="text-xs text-ink-muted block mb-1">Preset</label>
                <div className="flex gap-1 flex-wrap">
                  {[
                    { label: "Life", b: [3], s: [2, 3] },
                    { label: "HighLife", b: [3, 6], s: [2, 3] },
                    { label: "Day & Night", b: [3, 6, 7, 8], s: [3, 4, 6, 7, 8] },
                    { label: "Replicator", b: [1, 3, 5, 7], s: [1, 3, 5, 7] },
                    { label: "Seeds", b: [2], s: [] },
                    { label: "Maze", b: [3], s: [1, 2, 3, 4, 5] },
                  ].map(({ label, b, s }) => {
                    const active =
                      JSON.stringify(ca.birthRule) === JSON.stringify(b) &&
                      JSON.stringify(ca.survivalRule) === JSON.stringify(s);
                    return (
                      <button
                        key={label}
                        onClick={() => setCa({ birthRule: b, survivalRule: s, seed: Date.now() })}
                        className={`px-2 py-1 text-xs rounded border transition-colors ${
                          active ? "bg-ink text-surface" : "border-ink/10 hover:bg-ink/5"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Birth rule toggles */}
              <div>
                <label className="text-xs text-ink-muted block mb-1">Birth (B)</label>
                <div className="flex gap-1">
                  {Array.from({ length: 9 }, (_, n) => (
                    <button
                      key={n}
                      onClick={() =>
                        setCa({
                          birthRule: ca.birthRule.includes(n)
                            ? ca.birthRule.filter((x) => x !== n)
                            : [...ca.birthRule, n].sort((a, b) => a - b),
                          seed: Date.now(),
                        })
                      }
                      className={`w-7 h-7 text-xs rounded border transition-colors ${
                        ca.birthRule.includes(n)
                          ? "bg-ink text-surface border-ink"
                          : "border-ink/10 hover:bg-ink/5"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Survival rule toggles */}
              <div>
                <label className="text-xs text-ink-muted block mb-1">Survival (S)</label>
                <div className="flex gap-1">
                  {Array.from({ length: 9 }, (_, n) => (
                    <button
                      key={n}
                      onClick={() =>
                        setCa({
                          survivalRule: ca.survivalRule.includes(n)
                            ? ca.survivalRule.filter((x) => x !== n)
                            : [...ca.survivalRule, n].sort((a, b) => a - b),
                          seed: Date.now(),
                        })
                      }
                      className={`w-7 h-7 text-xs rounded border transition-colors ${
                        ca.survivalRule.includes(n)
                          ? "bg-ink text-surface border-ink"
                          : "border-ink/10 hover:bg-ink/5"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={resetCaSeed}
                className="px-3 py-1.5 text-xs border border-ink/10 rounded-md hover:bg-ink/5 transition-colors"
              >
                Regenerate
              </button>
            </>
          )}

          <Slider
            label="Animation speed"
            value={ca.animationSpeed}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => setCa({ animationSpeed: v })}
            format={(v) => v === 0 ? "paused" : `${v.toFixed(2)}x`}
          />
        </div>
      </section>

      {/* Moire */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Moire patterns
        </h3>

        <div className="flex flex-col gap-3">
          <button
            onClick={randomizeMoire}
            className="w-full px-3 py-1.5 text-xs border border-ink/10 rounded-md hover:bg-ink/5 transition-colors"
          >
            Randomize layers
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => setMoire({ dimension: "2d" })}
              className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${
                moire.dimension === "2d" ? "bg-ink text-surface border-ink" : "border-ink/10 hover:bg-ink/5"
              }`}
            >
              2D
            </button>
            <button
              onClick={() => setMoire({ dimension: "3d" })}
              className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${
                moire.dimension === "3d" ? "bg-ink text-surface border-ink" : "border-ink/10 hover:bg-ink/5"
              }`}
            >
              3D
            </button>
          </div>

          {moire.dimension === "2d" && (
            <Slider
              label="Animation speed"
              value={moire.animationSpeed}
              min={0}
              max={2}
              step={0.05}
              onChange={(v) => setMoire({ animationSpeed: v })}
              format={(v) => v === 0 ? "paused" : v.toFixed(2)}
            />
          )}

          {moire.dimension === "2d" &&
            moire.layers.map((layer, i) => (
              <div key={i} className="flex flex-col gap-2 pb-3 border-b border-ink/5">
                <span className="text-xs text-ink-muted">Layer {i + 1}</span>
                <Slider
                  label="Angle"
                  value={layer.angle}
                  min={0}
                  max={180}
                  step={0.5}
                  onChange={(v) => {
                    const layers = [...moire.layers];
                    layers[i] = { ...layer, angle: v };
                    setMoire({ layers });
                  }}
                  format={(v) => `${v.toFixed(1)}deg`}
                />
                <Slider
                  label="Spacing"
                  value={layer.spacing}
                  min={3}
                  max={40}
                  step={0.5}
                  onChange={(v) => {
                    const layers = [...moire.layers];
                    layers[i] = { ...layer, spacing: v };
                    setMoire({ layers });
                  }}
                  format={(v) => `${v}px`}
                />
                <Slider
                  label="Line width"
                  value={layer.lineWidth}
                  min={0.5}
                  max={4}
                  step={0.1}
                  onChange={(v) => {
                    const layers = [...moire.layers];
                    layers[i] = { ...layer, lineWidth: v };
                    setMoire({ layers });
                  }}
                  format={(v) => `${v.toFixed(1)}px`}
                />
                <div>
                  <label className="text-xs text-ink-muted block mb-1">Pattern</label>
                  <select
                    value={layer.pattern}
                    onChange={(e) => {
                      const layers = [...moire.layers];
                      layers[i] = { ...layer, pattern: e.target.value as MoirePatternType };
                      setMoire({ layers });
                    }}
                    className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
                  >
                    <option value="lines">Lines</option>
                    <option value="circles">Circles</option>
                    <option value="dots">Dots</option>
                    <option value="waves">Waves</option>
                    <option value="spiral">Spiral</option>
                    <option value="rose">Rose</option>
                  </select>
                </div>
              </div>
            ))}

          {moire.dimension === "2d" && moire.layers.length < 3 && (
            <button
              onClick={() =>
                setMoire({
                  layers: [
                    ...moire.layers,
                    { angle: 60 * moire.layers.length, spacing: 12, lineWidth: 1, pattern: "lines" },
                  ],
                })
              }
              className="px-3 py-1.5 text-xs border border-ink/10 rounded-md hover:bg-ink/5 transition-colors"
            >
              Add layer
            </button>
          )}

          {moire.dimension === "3d" && (
            <>
              <div>
                <label className="text-xs text-ink-muted block mb-1">Mesh</label>
                <select
                  value={moire.config3d.mesh}
                  onChange={(e) =>
                    setMoire({ config3d: { ...moire.config3d, mesh: e.target.value as MoireMesh } })
                  }
                  className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
                >
                  <option value="plane">Plane grid</option>
                  <option value="sphere">Sphere</option>
                  <option value="torus">Torus</option>
                </select>
              </div>
              <Slider
                label="Density"
                value={moire.config3d.meshDensity}
                min={10}
                max={100}
                onChange={(v) => setMoire({ config3d: { ...moire.config3d, meshDensity: v } })}
              />
              <Slider
                label="Rotation speed"
                value={moire.config3d.rotationSpeed}
                min={0}
                max={2}
                step={0.05}
                onChange={(v) => setMoire({ config3d: { ...moire.config3d, rotationSpeed: v } })}
                format={(v) => v.toFixed(2)}
              />
              <Slider
                label="Camera distance"
                value={moire.config3d.cameraDistance}
                min={2}
                max={15}
                step={0.5}
                onChange={(v) => setMoire({ config3d: { ...moire.config3d, cameraDistance: v } })}
                format={(v) => v.toFixed(1)}
              />
              <Slider
                label="Overlays"
                value={moire.config3d.overlayCount}
                min={1}
                max={3}
                onChange={(v) => setMoire({ config3d: { ...moire.config3d, overlayCount: v } })}
              />
            </>
          )}
        </div>
      </section>

      {/* Composition */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Composition
        </h3>
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-ink-muted block mb-1">Font</label>
            <FontSearch
              value={composition.family}
              onChange={(family) => setComposition({ family })}
            />
          </div>
          <Slider
            label="Weight"
            value={composition.weight}
            min={100}
            max={900}
            step={100}
            onChange={(v) => setComposition({ weight: v })}
          />
          <div>
            <label className="text-xs text-ink-muted block mb-1">Text</label>
            <input
              type="text"
              value={composition.text}
              onChange={(e) => setComposition({ text: e.target.value })}
              className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
              placeholder="arena0"
            />
          </div>
        </div>
      </section>

      {/* Hybrid */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Hybrid
        </h3>
        <div className="flex flex-col gap-3">

          {/* Mode selector */}
          <div className="flex gap-2">
            {(["temporal", "dual", "phase"] as HybridMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setHybrid({ mode: m })}
                className={`flex-1 py-1.5 text-xs rounded-md border transition-colors capitalize ${
                  hybrid.mode === m ? "bg-ink text-surface border-ink" : "border-ink/10 hover:bg-ink/5"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <Slider
            label="Animation speed"
            value={hybrid.animationSpeed}
            min={0}
            max={3}
            step={0.05}
            onChange={(v) => setHybrid({ animationSpeed: v })}
            format={(v) => v === 0 ? "paused" : `${v.toFixed(2)}x`}
          />

          {/* Temporal controls */}
          {hybrid.mode === "temporal" && (
            <>
              <Slider
                label="Temporal delta"
                value={hybrid.temporalDelta}
                min={1}
                max={60}
                onChange={(v) => setHybrid({ temporalDelta: v })}
                format={(v) => `${v} gen`}
              />
              <Slider
                label="Rotation amplitude"
                value={hybrid.temporalRotation}
                min={0}
                max={8}
                step={0.1}
                onChange={(v) => setHybrid({ temporalRotation: v })}
                format={(v) => `±${v.toFixed(1)}°`}
              />
            </>
          )}

          {/* Dual controls */}
          {hybrid.mode === "dual" && (
            <>
              <Slider
                label="Rule A"
                value={hybrid.dualRule1}
                min={0}
                max={255}
                onChange={(v) => setHybrid({ dualRule1: v })}
              />
              <Slider
                label="Rule B"
                value={hybrid.dualRule2}
                min={0}
                max={255}
                onChange={(v) => setHybrid({ dualRule2: v })}
              />
              <div className="flex gap-1 flex-wrap">
                {[
                  { a: 110, b: 30 },
                  { a: 110, b: 90 },
                  { a: 30, b: 184 },
                  { a: 54, b: 150 },
                ].map(({ a, b }) => (
                  <button
                    key={`${a}-${b}`}
                    onClick={() => setHybrid({ dualRule1: a, dualRule2: b })}
                    className="px-2 py-1 text-xs rounded border border-ink/10 hover:bg-ink/5 transition-colors"
                  >
                    {a}/{b}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Phase controls */}
          {hybrid.mode === "phase" && (
            <>
              <Slider
                label="Coupling"
                value={hybrid.phaseCoupling}
                min={0}
                max={2}
                step={0.05}
                onChange={(v) => setHybrid({ phaseCoupling: v })}
                format={(v) => v.toFixed(2)}
              />
              <div>
                <label className="text-xs text-ink-muted block mb-1">Initial mode</label>
                <select
                  value={hybrid.phaseInitMode}
                  onChange={(e) =>
                    setHybrid({
                      phaseInitMode: e.target.value as PhaseInitMode,
                      phaseResetToken: hybrid.phaseResetToken + 1,
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md"
                >
                  <option value="random">Random</option>
                  <option value="gradient">Gradient</option>
                  <option value="vortex">Vortex</option>
                </select>
              </div>
              <button
                onClick={() => setHybrid({ phaseResetToken: hybrid.phaseResetToken + 1 })}
                className="px-3 py-1.5 text-xs border border-ink/10 rounded-md hover:bg-ink/5 transition-colors"
              >
                Reinitialize
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
