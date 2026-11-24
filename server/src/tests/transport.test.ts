import { describe, it, expect } from "vitest";
import { parseCreateVehicleInput } from "../utils/transport.validation.js";

const createVehicle = (overrides = {}) => ({
  licensePlate: "ABC-123",
  vehicleType: "CAR",
  capacity: 4,
  ...overrides,
});

describe("parseCreateVehicleInput", () => {
  it("elfogadja az érvényes járművet", () => {
    expect(parseCreateVehicleInput(createVehicle())).toStrictEqual({
      licensePlate: "ABC-123",
      vehicleType: "CAR",
      capacity: 4,
    });
  });

  it("elfogadja a határértékeket", () => {
    expect(
      parseCreateVehicleInput(createVehicle({ capacity: 1 })),
    ).toMatchObject({ capacity: 1 });

    expect(
      parseCreateVehicleInput(createVehicle({ capacity: 100 })),
    ).toMatchObject({ capacity: 100 });
  });

  it("elutasítja az érvénytelen járműtípust", () => {
    expect(() =>
      parseCreateVehicleInput({
        ...createVehicle(),
        vehicleType: "TRUCK",
      }),
    ).toThrow("Érvénytelen járműtípus.");
  });

  it("elutasítja az érvénytelen rendszámot", () => {
    expect(() =>
      parseCreateVehicleInput(createVehicle({ licensePlate: "ABC@123" })),
    ).toThrow("A rendszám csak betűket, számokat és kötőjelet tartalmazhat.");
  });

  it("elutasítja az érvénytelen kapacitást", () => {
    expect(() =>
      parseCreateVehicleInput(createVehicle({ capacity: 101 })),
    ).toThrow("A férőhelyek száma 1 és 100 közötti egész szám lehet.");
  });

  it("elutasítja az érvénytelen bemenetet", () => {
    expect(() => parseCreateVehicleInput(null)).toThrow("Érvénytelen kérés.");
  });
});
