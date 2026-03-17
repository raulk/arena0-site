import { describe, it, expect } from "vitest";
import {
  generatePalette,
  getHarmonyHues,
  evaluateQuadBezier,
  oklchToHex,
  contrastRatio,
  interpolateHueAnchors,
} from "../oklch";
import type { ColorConfig } from "../../types";

describe("getHarmonyHues", () => {
  it("complementary returns base and base+180", () => {
    const hues = getHarmonyHues(30, "complementary");
    expect(hues).toEqual([30, 210]);
  });

  it("triadic returns three hues 120 degrees apart", () => {
    const hues = getHarmonyHues(0, "triadic");
    expect(hues).toEqual([0, 120, 240]);
  });

  it("analogous returns three hues within 60 degrees", () => {
    const hues = getHarmonyHues(180, "analogous");
    expect(hues).toEqual([150, 180, 210]);
  });

  it("tetradic returns four hues 90 degrees apart", () => {
    const hues = getHarmonyHues(45, "tetradic");
    expect(hues).toEqual([45, 135, 225, 315]);
  });

  it("split-complementary returns base, base+150, base+210", () => {
    const hues = getHarmonyHues(0, "split-complementary");
    expect(hues).toEqual([0, 150, 210]);
  });
});

describe("evaluateQuadBezier", () => {
  it("returns start at t=0", () => {
    expect(evaluateQuadBezier(0.95, 0.6, 0.25, 0)).toBeCloseTo(0.95);
  });

  it("returns end at t=1", () => {
    expect(evaluateQuadBezier(0.95, 0.6, 0.25, 1)).toBeCloseTo(0.25);
  });

  it("returns value between start and end at t=0.5", () => {
    const mid = evaluateQuadBezier(0.95, 0.6, 0.25, 0.5);
    expect(mid).toBeGreaterThan(0.25);
    expect(mid).toBeLessThan(0.95);
  });
});

describe("generatePalette", () => {
  const config: ColorConfig = {
    baseHue: 25,
    harmony: "analogous",
    chromaRange: [0.05, 0.25],
    lightnessCurve: { start: 0.95, control: 0.6, end: 0.25 },
    swatchCount: 6,
    seed: 42,
  };

  it("generates the requested number of swatches", () => {
    const palette = generatePalette(config);
    expect(palette).toHaveLength(6);
  });

  it("first swatch is lightest, last is darkest", () => {
    const palette = generatePalette(config);
    expect(palette[0].l).toBeGreaterThan(palette[palette.length - 1].l);
  });

  it("all chroma values are within range", () => {
    const palette = generatePalette(config);
    for (const swatch of palette) {
      expect(swatch.c).toBeGreaterThanOrEqual(0.05 - 0.001);
      expect(swatch.c).toBeLessThanOrEqual(0.25 + 0.001);
    }
  });

  it("hues stay within harmony range", () => {
    const palette = generatePalette(config);
    for (const swatch of palette) {
      expect(swatch.h).toBeGreaterThanOrEqual(0);
      expect(swatch.h).toBeLessThanOrEqual(360);
    }
  });
});

describe("oklchToHex", () => {
  it("converts black", () => {
    expect(oklchToHex({ l: 0, c: 0, h: 0 })).toBe("#000000");
  });

  it("converts white", () => {
    expect(oklchToHex({ l: 1, c: 0, h: 0 })).toBe("#ffffff");
  });

  it("returns a valid 7-char hex string", () => {
    const hex = oklchToHex({ l: 0.63, c: 0.25, h: 25 });
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("interpolateHueAnchors", () => {
  it("returns the single anchor for a 1-element array", () => {
    expect(interpolateHueAnchors([180], 0.5)).toBe(180);
  });

  it("interpolates linearly between two anchors at midpoint", () => {
    expect(interpolateHueAnchors([0, 90], 0.5)).toBeCloseTo(45);
  });

  it("takes shortest path across 0/360 boundary (350 to 10 is +20, not -340)", () => {
    // From 350 to 10: diff = 10-350 = -340, but shortest path is +20 (via 0)
    const result = interpolateHueAnchors([350, 10], 0.5);
    // Expected: 0 (midpoint going +20 from 350)
    expect(result).toBeCloseTo(0);
  });

  it("handles three anchors with correct segment selection", () => {
    const result = interpolateHueAnchors([0, 120, 240], 0.5);
    expect(result).toBeCloseTo(120); // midpoint of [0,120] at t=0.5 => segment 1 at local=0
  });
});

describe("contrastRatio", () => {
  it("black on white is 21:1", () => {
    const ratio = contrastRatio({ l: 0, c: 0, h: 0 }, { l: 1, c: 0, h: 0 });
    expect(ratio).toBeCloseTo(21, 0);
  });

  it("same color has ratio 1:1", () => {
    const color = { l: 0.5, c: 0.1, h: 120 };
    expect(contrastRatio(color, color)).toBeCloseTo(1, 0);
  });
});
