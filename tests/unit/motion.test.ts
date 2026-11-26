import { describe, expect, it } from "vitest";
import { isCoarsePointer, shouldAnimate } from "../../src/scripts/motion";

const win = (matching: string[]) => ({
  matchMedia: (q: string) => ({ matches: matching.includes(q) }),
});

describe("shouldAnimate", () => {
  it("e falso com prefers-reduced-motion: reduce", () => {
    expect(shouldAnimate(win(["(prefers-reduced-motion: reduce)"]))).toBe(false);
  });
  it("e verdadeiro caso contrario", () => {
    expect(shouldAnimate(win([]))).toBe(true);
  });
});

describe("isCoarsePointer", () => {
  it("e verdadeiro com pointer: coarse", () => {
    expect(isCoarsePointer(win(["(pointer: coarse)"]))).toBe(true);
  });
  it("e falso caso contrario", () => {
    expect(isCoarsePointer(win([]))).toBe(false);
  });
});
