import { create } from "zustand";
import type { DesignConfig, ColorConfig, TypographyConfig, CaConfig, MoireConfig, CompositionConfig, MoirePatternType, HybridConfig, PhaseInitMode } from "./types";

const defaultColor: ColorConfig = {
  baseHue: 25,
  harmony: "analogous",
  chromaRange: [0.05, 0.25],
  lightnessCurve: { start: 0.95, control: 0.6, end: 0.25 },
  swatchCount: 6,
  seed: Date.now(),
};

const defaultTypography: TypographyConfig = {
  display: { family: "Outfit", weight: 800, letterSpacing: -0.03, lineHeight: 56, axes: {} },
  body: { family: "Outfit", weight: 400, letterSpacing: 0, lineHeight: 28, axes: {} },
  code: { family: "JetBrains Mono", weight: 400, letterSpacing: 0, lineHeight: 24, axes: {} },
  baseSize: 16,
  scaleRatio: 1.25,
};

const defaultCa: CaConfig = {
  mode: "1d",
  rule: 110,
  cellSize: 4,
  generations: 100,
  birthRule: [3],
  survivalRule: [2, 3],
  animationSpeed: 1,
  seed: Date.now(),
};

const defaultMoire: MoireConfig = {
  dimension: "2d",
  layers: [
    { angle: 0, spacing: 12, lineWidth: 1, pattern: "lines" },
    { angle: 30, spacing: 12, lineWidth: 1, pattern: "lines" },
  ],
  config3d: { mesh: "plane", rotationSpeed: 0.5, cameraDistance: 5, meshDensity: 40, overlayCount: 2 },
  animationSpeed: 0.3,
  seed: Date.now(),
};

const defaultComposition: CompositionConfig = {
  family: "Outfit",
  weight: 800,
  text: "arena0",
};

const defaultHybrid: HybridConfig = {
  mode: "temporal",
  animationSpeed: 1,
  temporalDelta: 15,
  temporalRotation: 2.5,
  dualRule1: 110,
  dualRule2: 30,
  phaseCoupling: 0.5,
  phaseInitMode: "random",
  phaseResetToken: 0,
};

// Small inline list for randomizeAll - full metadata lives in lib/fonts.ts
const RANDOM_SANS = ["Outfit", "Inter", "Space Grotesk", "Manrope", "DM Sans", "Bricolage Grotesque", "Instrument Sans", "Geist", "Plus Jakarta Sans", "Sora"];
const RANDOM_MONO = ["JetBrains Mono", "Fira Code", "Source Code Pro", "DM Mono", "Geist Mono", "IBM Plex Mono"];

interface Store {
  config: DesignConfig;
  activeTab: "color" | "typography" | "motifs";
  backgroundSwatchIndex: number; // index into palette; -1 = default white
  setActiveTab: (tab: Store["activeTab"]) => void;
  setBackgroundSwatchIndex: (i: number) => void;
  setColor: (patch: Partial<ColorConfig>) => void;
  setTypography: (patch: Partial<TypographyConfig>) => void;
  setCa: (patch: Partial<CaConfig>) => void;
  setMoire: (patch: Partial<MoireConfig>) => void;
  setComposition: (patch: Partial<CompositionConfig>) => void;
  setHybrid: (patch: Partial<HybridConfig>) => void;
  resetCaSeed: () => void;
  randomizeAll: () => void;
  randomizeMoire: () => void;
  importConfig: (json: string) => void;
  exportConfig: () => string;
}

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const useStore = create<Store>((set, get) => ({
  config: { color: defaultColor, typography: defaultTypography, ca: defaultCa, moire: defaultMoire, composition: defaultComposition, hybrid: defaultHybrid },
  activeTab: "color",
  backgroundSwatchIndex: -1,
  setActiveTab: (tab) => set({ activeTab: tab }),
  setBackgroundSwatchIndex: (i) => set({ backgroundSwatchIndex: i }),
  // Setters use shallow merge. For nested fields, callers must spread existing nested objects,
  // e.g. setColor({ lightnessCurve: { ...config.color.lightnessCurve, control: 0.7 } }).
  setColor: (patch) =>
    set((s) => ({ config: { ...s.config, color: { ...s.config.color, ...patch } } })),
  setTypography: (patch) =>
    set((s) => ({ config: { ...s.config, typography: { ...s.config.typography, ...patch } } })),
  setCa: (patch) =>
    set((s) => ({ config: { ...s.config, ca: { ...s.config.ca, ...patch } } })),
  setMoire: (patch) =>
    set((s) => ({ config: { ...s.config, moire: { ...s.config.moire, ...patch } } })),
  setComposition: (patch) =>
    set((s) => ({ config: { ...s.config, composition: { ...s.config.composition, ...patch } } })),
  setHybrid: (patch) =>
    set((s) => ({ config: { ...s.config, hybrid: { ...s.config.hybrid, ...patch } } })),
  resetCaSeed: () =>
    set((s) => ({ config: { ...s.config, ca: { ...s.config.ca, seed: Date.now() } } })),
  randomizeAll: () =>
    set((s) => ({
      config: {
        ...s.config,
        color: { ...s.config.color, baseHue: Math.random() * 360, seed: Date.now() },
        typography: {
          ...s.config.typography,
          display: { ...s.config.typography.display, family: pick(RANDOM_SANS) },
          body: { ...s.config.typography.body, family: pick(RANDOM_SANS) },
          code: { ...s.config.typography.code, family: pick(RANDOM_MONO) },
        },
        ca: { ...s.config.ca, rule: Math.floor(Math.random() * 256), seed: Date.now() },
        moire: {
          ...s.config.moire,
          layers: s.config.moire.layers.map((l) => ({
            ...l,
            angle: Math.random() * 90,
            spacing: 6 + Math.random() * 20,
          })),
        },
      },
    })),
  randomizeMoire: () => {
    const patterns: MoirePatternType[] = ["lines", "circles", "dots", "waves", "spiral", "rose"];
    const layerCount = 2 + Math.floor(Math.random() * 2); // 2 or 3 layers
    const layers = Array.from({ length: layerCount }, () => ({
      angle: Math.random() * 180,
      spacing: 6 + Math.random() * 24,
      lineWidth: 0.5 + Math.random() * 2,
      pattern: pick(patterns),
    }));
    set((s) => ({
      config: {
        ...s.config,
        moire: { ...s.config.moire, layers, seed: Date.now() },
      },
    }));
  },
  importConfig: (json) => {
    try {
      const parsed: unknown = JSON.parse(json);
      // TODO(task-16): validate with Zod schema
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        "color" in parsed &&
        "typography" in parsed &&
        "ca" in parsed &&
        "moire" in parsed
      ) {
        const p = parsed as Record<string, unknown>;
        // Merge with defaultComposition for backward compat
        const composition = (p.composition as CompositionConfig | undefined) ?? defaultComposition;
        set({ config: { ...(parsed as DesignConfig), composition } });
      } else {
        console.error("Config JSON missing required sections");
      }
    } catch {
      console.error("Invalid config JSON");
    }
  },
  exportConfig: () => JSON.stringify(get().config, null, 2),
}));
