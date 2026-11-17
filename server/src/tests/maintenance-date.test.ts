import { describe, expect, it } from "vitest";
import { normalizeOptionalDate } from "../utils/maintenance.validation.js";

describe("Karbantartási határidő validálása", () => {
  it("elfogadja az érvényes dátumot", () => {
    const result = normalizeOptionalDate("2026-11-20T12:00:00.000Z");

    expect(result).toBeInstanceOf(Date);
    expect(result?.toISOString()).toBe("2026-11-20T12:00:00.000Z");
  });

  it("elfogadja az üres határidőt", () => {
    expect(normalizeOptionalDate("")).toBeNull();
    expect(normalizeOptionalDate(null)).toBeNull();
  });

  it("elutasítja az érvénytelen dátumot", () => {
    expect(normalizeOptionalDate("nem-datum")).toBeUndefined();
  });
});
