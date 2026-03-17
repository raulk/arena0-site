import { useRef, useEffect, useMemo } from "react";
import { useStore } from "../../store";
import { evolve1D } from "../../lib/cellular";
import {
  renderTemporalMoire,
  renderDualCA,
  initPhaseField,
  stepPhaseField,
  renderPhaseField,
} from "../../lib/hybrid";
import { generatePalette, oklchToCss } from "../../lib/oklch";

export function HybridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hybrid = useStore((s) => s.config.hybrid);
  const ca = useStore((s) => s.config.ca);
  const color = useStore((s) => s.config.color);

  const palette = useMemo(() => generatePalette(color), [color]);

  // Derive colors from palette
  const liveColor = palette[palette.length - 1]
    ? oklchToCss(palette[palette.length - 1])
    : "#1a1a1a";
  const ghostColor = palette[Math.floor(palette.length * 0.4)]
    ? oklchToCss(palette[Math.floor(palette.length * 0.4)])
    : "#666";
  const color2 = palette[Math.floor(palette.length * 0.6)]
    ? oklchToCss(palette[Math.floor(palette.length * 0.6)])
    : "#888";
  const bgColor = palette[0] ? oklchToCss(palette[0]) : "#f5f5f0";

  // Pre-compute CA grids (for temporal + dual)
  const grids = useMemo(() => {
    const width = 200; // columns (will be scaled to canvas)
    return evolve1D(ca.rule, width, ca.generations);
  }, [ca.rule, ca.generations]);

  const grids2 = useMemo(() => {
    const width = 200;
    return evolve1D(hybrid.dualRule2, width, ca.generations);
  }, [hybrid.dualRule2, ca.generations]);

  // Phase field in a ref (mutable, not triggering re-renders)
  const phasesRef = useRef<Float32Array>(new Float32Array(0));
  const phaseRows = 60;
  const phaseCols = 100;

  // Re-init phase field when mode changes to "phase" or reset token changes
  useEffect(() => {
    phasesRef.current = initPhaseField(phaseRows, phaseCols, hybrid.phaseInitMode);
  }, [hybrid.phaseInitMode, hybrid.phaseResetToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId: number;
    let rotationAngle = 0; // temporal: oscillating angle accumulator
    let scrollT = 0;       // dual: scroll time accumulator
    let lastTs = 0;

    const cellSize = ca.cellSize;

    const tick = (ts: number) => {
      const delta = Math.min(ts - lastTs, 50); // cap at 50ms
      lastTs = ts;
      const speed = hybrid.animationSpeed;

      if (hybrid.mode === "temporal") {
        // Oscillate ghost rotation at a visible rate (~one full sweep per 5s at speed=1)
        rotationAngle += delta * 0.001 * speed * 1.2;
        const rotation = hybrid.temporalRotation * Math.sin(rotationAngle);
        renderTemporalMoire(
          ctx,
          canvas.width,
          canvas.height,
          grids,
          cellSize,
          rotation,
          hybrid.temporalDelta,
          liveColor,
          ghostColor,
          bgColor,
        );
      } else if (hybrid.mode === "dual") {
        // Scroll two grids at different rates — golden ratio creates aperiodic interference
        scrollT += delta * 0.001 * speed;
        const rowOffset1 = Math.floor(scrollT * 12) % Math.max(1, grids.length);
        const rowOffset2 = Math.floor(scrollT * 12 * 1.618) % Math.max(1, grids2.length);
        renderDualCA(
          ctx,
          canvas.width,
          canvas.height,
          grids,
          grids2,
          cellSize,
          liveColor,
          color2,
          bgColor,
          rowOffset1,
          rowOffset2,
        );
      } else {
        // Phase: step the field each frame (rate controlled by speed)
        if (speed > 0 && phasesRef.current.length > 0) {
          const steps = Math.max(1, Math.round(speed * 2));
          for (let i = 0; i < steps; i++) {
            phasesRef.current = stepPhaseField(
              phasesRef.current,
              phaseRows,
              phaseCols,
              hybrid.phaseCoupling,
            );
          }
        }
        renderPhaseField(
          ctx,
          canvas.width,
          canvas.height,
          phasesRef.current,
          phaseRows,
          phaseCols,
          palette,
          oklchToCss,
          bgColor,
        );
      }

      if (speed > 0 || hybrid.mode === "temporal" || hybrid.mode === "dual") {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame((ts) => {
      lastTs = ts;
      frameId = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frameId);
  }, [hybrid, ca.cellSize, grids, grids2, palette, liveColor, ghostColor, color2, bgColor]);

  const modeLabel: Record<string, string> = {
    temporal: "Temporal interference",
    dual: "Dual automata",
    phase: "Phase field",
  };

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
        {modeLabel[hybrid.mode]}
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
