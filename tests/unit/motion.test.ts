import { describe, expect, it } from "vitest";
import { SHAPES, shapePoints } from "@/lib/motion/shapes";
import { resolveTier } from "@/lib/motion/tier";

describe("shapePoints", () => {
  for (const shape of SHAPES) {
    it(`returns ${shape} as finite xyz triples inside the unit cube`, () => {
      const points = shapePoints(shape, 900);
      expect(points).toBeInstanceOf(Float32Array);
      expect(points.length).toBe(2700);
      for (const value of points) {
        expect(Number.isFinite(value)).toBe(true);
        expect(Math.abs(value)).toBeLessThanOrEqual(1);
      }
    });
  }

  it("tilts the rings so they are never coplanar", () => {
    const points = shapePoints("rings", 900);
    let min = Infinity;
    let max = -Infinity;
    for (let i = 2; i < points.length; i += 3) {
      min = Math.min(min, points[i]);
      max = Math.max(max, points[i]);
    }
    expect(max - min).toBeGreaterThan(0.3);
  });

  it("is deterministic, so the still frame matches between server and client", () => {
    expect(Array.from(shapePoints("cube", 60))).toEqual(Array.from(shapePoints("cube", 60)));
  });

  it("gives each shape a different layout", () => {
    expect(Array.from(shapePoints("sphere", 30))).not.toEqual(Array.from(shapePoints("star", 30)));
  });
});

describe("resolveTier", () => {
  it("turns motion off when the visitor asks for reduced motion", () => {
    expect(resolveTier({ reducedMotion: true, width: 1440, deviceMemory: 8 })).toBe("none");
  });

  it("uses the light tier on narrow screens", () => {
    expect(resolveTier({ reducedMotion: false, width: 390, deviceMemory: 8 })).toBe("lite");
    expect(resolveTier({ reducedMotion: false, width: 767, deviceMemory: undefined })).toBe("lite");
  });

  it("uses the light tier on low-memory devices", () => {
    expect(resolveTier({ reducedMotion: false, width: 1440, deviceMemory: 4 })).toBe("lite");
  });

  it("uses the full tier on capable desktops, and when memory is unknown", () => {
    expect(resolveTier({ reducedMotion: false, width: 1440, deviceMemory: 8 })).toBe("full");
    expect(resolveTier({ reducedMotion: false, width: 768, deviceMemory: undefined })).toBe("full");
  });
});
