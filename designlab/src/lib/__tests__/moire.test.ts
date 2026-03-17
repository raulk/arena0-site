import { describe, it, expect } from "vitest";
import { computeMoireLines, computeMoireCircles, computeMoireDots } from "../moire";

describe("computeMoireLines", () => {
  it("generates lines at the specified spacing", () => {
    const lines = computeMoireLines(100, 100, 10, 0);
    expect(lines.length).toBeGreaterThanOrEqual(10);
  });

  it("returns line objects with x1, y1, x2, y2", () => {
    const lines = computeMoireLines(100, 100, 20, 0);
    expect(lines[0]).toHaveProperty("x1");
    expect(lines[0]).toHaveProperty("y1");
    expect(lines[0]).toHaveProperty("x2");
    expect(lines[0]).toHaveProperty("y2");
  });
});

describe("computeMoireCircles", () => {
  it("generates concentric circles", () => {
    const circles = computeMoireCircles(200, 200, 15);
    expect(circles.length).toBeGreaterThan(0);
    expect(circles[0]).toHaveProperty("cx");
    expect(circles[0]).toHaveProperty("cy");
    expect(circles[0]).toHaveProperty("r");
  });
});

describe("computeMoireDots", () => {
  it("generates dot positions", () => {
    const dots = computeMoireDots(100, 100, 20, 0);
    expect(dots.length).toBeGreaterThan(0);
    expect(dots[0]).toHaveProperty("x");
    expect(dots[0]).toHaveProperty("y");
  });
});
