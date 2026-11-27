import { describe, expect, it } from "vitest";
import { validateAreaName } from "../utils/admin-area.validation.js";

describe("Admint terüklet validálás", () => {
  it("elfogadja a 100 karakternél rövidebb területneveket", () => {
    expect(validateAreaName("terület név")).toEqual({
      name: "terület név",
      valid: true,
    });
    expect(validateAreaName(" a ")).toEqual({
      name: "a",
      valid: true,
    });
    expect(validateAreaName("a".repeat(100))).toEqual({
      name: "a".repeat(100),
      valid: true,
    });
  });

  it("elutasítja a nem szöveg értékeket", () => {
    expect(validateAreaName(null).valid).toBe(false);
    expect(validateAreaName(undefined).valid).toBe(false);
    expect(validateAreaName(12345).valid).toBe(false);
  });

  it("elutasítja a csak szóközt", () => {
    expect(validateAreaName("     ").valid).toBe(false);
  });

  it("elutasítja az üres vagy a >100 hosszuságú területneveket", () => {
    expect(validateAreaName("").valid).toBe(false);
    expect(validateAreaName("a".repeat(101)).valid).toBe(false);
  });
});
