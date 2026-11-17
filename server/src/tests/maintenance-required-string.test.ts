import { describe, expect, it } from "vitest";
import { normalizeRequiredString } from "../utils/maintenance.validation.js";

describe("Kötelező karbantartási adatok validálása", () => {
  it("elfogadja és megtisztítja az érvényes szöveget", () => {
    expect(normalizeRequiredString("  Folyosói lámpa javítása  ")).toBe(
      "Folyosói lámpa javítása",
    );
  });

  it("elutasítja az üres vagy csak szóközöket tartalmazó értéket", () => {
    expect(normalizeRequiredString("")).toBeNull();
    expect(normalizeRequiredString("     ")).toBeNull();
  });

  it("elutasítja a nem szöveges értékeket", () => {
    expect(normalizeRequiredString(null)).toBeNull();
    expect(normalizeRequiredString(undefined)).toBeNull();
    expect(normalizeRequiredString(123)).toBeNull();
  });
});
