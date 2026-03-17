export interface OklchColor {
  l: number; // lightness 0-1
  c: number; // chroma 0-0.4
  h: number; // hue 0-360
}

export type HarmonyMode =
  | "analogous"
  | "complementary"
  | "triadic"
  | "tetradic"
  | "split-complementary";

export interface LightnessCurve {
  start: number;   // default 0.95
  control: number; // user-draggable, default 0.6
  end: number;     // default 0.25
}

export interface ColorConfig {
  baseHue: number;
  harmony: HarmonyMode;
  chromaRange: [number, number]; // [min, max] in 0-0.4
  lightnessCurve: LightnessCurve;
  swatchCount: number; // 3-12
  seed: number;
}

export interface FontSlotConfig {
  family: string;
  weight: number;
  letterSpacing: number; // em
  lineHeight: number;    // px
  axes: Record<string, number>; // variable font axes, e.g. { wdth: 100, slnt: 0 }
}

export interface TypographyConfig {
  display: FontSlotConfig;
  body: FontSlotConfig;
  code: FontSlotConfig;
  baseSize: number;     // px, default 16
  scaleRatio: number;   // modular scale, default 1.25 (major third)
}

export type CaMode = "1d" | "2d";

export interface CaConfig {
  mode: CaMode;
  rule: number;          // 0-255 for 1D
  cellSize: number;      // px
  generations: number;
  birthRule: number[];   // for 2D Game of Life, e.g. [3]
  survivalRule: number[]; // e.g. [2, 3]
  animationSpeed: number; // 0 = static, 1 = normal
  seed: number;           // used to re-randomize 2D initial state
}

export type MoirePatternType = "lines" | "circles" | "dots" | "waves" | "spiral" | "rose";
export type MoireMesh = "plane" | "sphere" | "torus";
export type MoireDimension = "2d" | "3d";

export interface MoireLayer {
  angle: number;
  spacing: number;
  lineWidth: number;
  pattern: MoirePatternType;
}

export interface Moire3DConfig {
  mesh: MoireMesh;
  rotationSpeed: number;
  cameraDistance: number;
  meshDensity: number;
  overlayCount: number; // 1-3
}

export interface MoireConfig {
  dimension: MoireDimension;
  layers: MoireLayer[];  // 2D mode
  config3d: Moire3DConfig;
  animationSpeed: number; // 0 = paused, 1 = normal
  seed: number;
}

export interface CompositionConfig {
  family: string;
  weight: number;
  text: string;
}

export type HybridMode = "temporal" | "dual" | "phase";
export type PhaseInitMode = "random" | "gradient" | "vortex";

export interface HybridConfig {
  mode: HybridMode;
  animationSpeed: number;       // 0 = paused, 1 = normal
  // Temporal
  temporalDelta: number;        // 1-60: how many generations back the ghost is
  temporalRotation: number;     // 0-8 deg: ghost layer rotation (drives moiré beat frequency)
  // Dual
  dualRule1: number;            // 0-255
  dualRule2: number;            // 0-255
  // Phase
  phaseCoupling: number;        // 0-2: Kuramoto coupling strength
  phaseInitMode: PhaseInitMode;
  phaseResetToken: number;      // increment to force re-init
}

export interface DesignConfig {
  color: ColorConfig;
  typography: TypographyConfig;
  ca: CaConfig;
  moire: MoireConfig;
  composition: CompositionConfig;
  hybrid: HybridConfig;
}

export interface FontMeta {
  family: string;
  category: string;
  axes: Record<string, [number, number]>; // axis name -> [min, max]
}
