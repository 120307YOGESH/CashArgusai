import { describe, expect, it } from "vitest";
import { findWeaknesses, parseLabel, type Detection } from "@/lib/argus/analysis";

const d = (building: string, level: number): Detection => ({ label: "", building, level, score: 1, box: { x: 0, y: 0, w: 1, h: 1 } });

describe("argus analysis", () => {
  it("parses model labels into building and level", () => {
    expect(parseLabel("cannon_L4")).toEqual({ building: "cannon", level: 4 });
  });
  it("flags a defense two levels below average", () => {
    const w = findWeaknesses([d("cannon", 6), d("cannon", 6), d("archer_tower", 6), d("mortar", 2), d("air_defense", 6)]);
    expect(w.some((x) => x.target?.building === "mortar")).toBe(true);
  });
});
