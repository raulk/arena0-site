import { describe, it, expect } from "vitest";
import { evolve1D, evolve2D } from "../cellular";

describe("evolve1D", () => {
  it("produces the requested number of generations", () => {
    const grid = evolve1D(110, 20, 10);
    expect(grid).toHaveLength(10);
    expect(grid[0]).toHaveLength(20);
  });

  it("starts with a single center cell by default", () => {
    const grid = evolve1D(110, 11, 1);
    expect(grid[0][5]).toBe(true);
    expect(grid[0][0]).toBe(false);
  });

  it("Rule 90 generation 1 has two cells", () => {
    const grid = evolve1D(90, 11, 2);
    expect(grid[1][4]).toBe(true);
    expect(grid[1][5]).toBe(false);
    expect(grid[1][6]).toBe(true);
  });

  it("accepts custom initial state", () => {
    const init = [true, false, true, false, true];
    const grid = evolve1D(110, 5, 1, init);
    expect(grid[0]).toEqual(init);
  });
});

describe("evolve2D", () => {
  it("produces the requested number of generations", () => {
    const grids = evolve2D(10, 10, 5, [3], [2, 3]);
    expect(grids).toHaveLength(5);
  });

  it("blinker oscillates with B3/S23", () => {
    const init = Array.from({ length: 5 }, () => new Array(5).fill(false));
    init[2][1] = true;
    init[2][2] = true;
    init[2][3] = true;
    const grids = evolve2D(5, 5, 3, [3], [2, 3], init);
    // Gen 1: horizontal blinker becomes vertical
    expect(grids[1][1][2]).toBe(true);
    expect(grids[1][2][2]).toBe(true);
    expect(grids[1][3][2]).toBe(true);
    expect(grids[1][2][1]).toBe(false);
    expect(grids[1][2][3]).toBe(false);
  });
});
