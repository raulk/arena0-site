import type { OklchColor, HarmonyMode, ColorConfig } from "../types";

export function getHarmonyHues(base: number, mode: HarmonyMode): number[] {
  const wrap = (h: number) => ((h % 360) + 360) % 360;
  switch (mode) {
    case "complementary":
      return [wrap(base), wrap(base + 180)];
    case "triadic":
      return [wrap(base), wrap(base + 120), wrap(base + 240)];
    case "tetradic":
      return [wrap(base), wrap(base + 90), wrap(base + 180), wrap(base + 270)];
    case "analogous":
      return [wrap(base - 30), wrap(base), wrap(base + 30)];
    case "split-complementary":
      return [wrap(base), wrap(base + 150), wrap(base + 210)];
  }
}

export function evaluateQuadBezier(
  p0: number,
  p1: number,
  p2: number,
  t: number,
): number {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

// Simple integer hash for seeded perturbation
function hash(n: number): number {
  let x = n | 0;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  x = ((x >>> 16) ^ x) * 0x45d9f3b;
  return ((x >>> 16) ^ x) >>> 0;
}

export function interpolateHueAnchors(anchors: number[], t: number): number {
  if (anchors.length === 1) return anchors[0];
  const segment = t * (anchors.length - 1);
  const i = Math.min(Math.floor(segment), anchors.length - 2);
  const local = segment - i;
  const a = anchors[i];
  const b = anchors[i + 1];
  let diff = b - a;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return ((a + diff * local) % 360 + 360) % 360;
}

export function generatePalette(config: ColorConfig): OklchColor[] {
  const { baseHue, harmony, chromaRange, lightnessCurve, swatchCount, seed } =
    config;
  const anchors = getHarmonyHues(baseHue, harmony);
  const swatches: OklchColor[] = [];

  for (let i = 0; i < swatchCount; i++) {
    const t = swatchCount === 1 ? 0 : i / (swatchCount - 1);
    const h = interpolateHueAnchors(anchors, t);
    const l = evaluateQuadBezier(
      lightnessCurve.start,
      lightnessCurve.control,
      lightnessCurve.end,
      t,
    );
    const chromaT = 0.5 + 0.5 * Math.sin(t * Math.PI);
    const c = chromaRange[0] + (chromaRange[1] - chromaRange[0]) * chromaT;
    const seedJitter = (hash(seed + i) / 0xffffffff - 0.5) * 10; // ±5 degrees
    swatches.push({ l, c, h: ((h + seedJitter) % 360 + 360) % 360 });
  }

  return swatches;
}

function oklchToOklab(color: OklchColor): [number, number, number] {
  const hRad = (color.h * Math.PI) / 180;
  return [color.l, color.c * Math.cos(hRad), color.c * Math.sin(hRad)];
}

function oklabToLinearSrgb(
  L: number,
  a: number,
  b: number,
): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function linearToSrgb(c: number): number {
  if (c <= 0.0031308) return 12.92 * c;
  return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function oklchToHex(color: OklchColor): string {
  const [L, a, b] = oklchToOklab(color);
  const [lr, lg, lb] = oklabToLinearSrgb(L, a, b);
  const r = Math.round(clamp01(linearToSrgb(lr)) * 255);
  const g = Math.round(clamp01(linearToSrgb(lg)) * 255);
  const bl = Math.round(clamp01(linearToSrgb(lb)) * 255);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${bl.toString(16).padStart(2, "0")}`;
}

export function oklchToCss(color: OklchColor): string {
  return `oklch(${color.l.toFixed(3)} ${color.c.toFixed(3)} ${color.h.toFixed(1)})`;
}

function srgbToLuminance(color: OklchColor): number {
  const [L, a, b] = oklchToOklab(color);
  const [lr, lg, lb] = oklabToLinearSrgb(L, a, b);
  return 0.2126 * clamp01(lr) + 0.7152 * clamp01(lg) + 0.0722 * clamp01(lb);
}

export function contrastRatio(a: OklchColor, b: OklchColor): number {
  const la = srgbToLuminance(a);
  const lb = srgbToLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}
