import { describe, expect, it } from "vitest";
import { normalizePriority } from "../utils/maintenance.validation.js";

describe("Karbantartási prioritás validálása", () => {
  it("elfogadja az 1 és 7 közötti egész prioritásokat", () => {
    expect(normalizePriority(1)).toBe(1);
    expect(normalizePriority(4)).toBe(4);
    expect(normalizePriority(7)).toBe(7);
  });

  it("elutasítja a tartományon kívüli értékeket", () => {
    expect(normalizePriority(0)).toBeUndefined();
    expect(normalizePriority(8)).toBeUndefined();
    expect(normalizePriority(-1)).toBeUndefined();
  });

  it("elutasítja a tört és nem numerikus értékeket", () => {
    expect(normalizePriority(2.5)).toBeUndefined();
    expect(normalizePriority("magas")).toBeUndefined();
  });
});
