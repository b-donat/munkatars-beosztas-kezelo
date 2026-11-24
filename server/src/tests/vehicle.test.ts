import { describe, it, expect } from "vitest";
import { parseCreateTransportInput } from "../utils/transport.validation.js";

const createTransport = (overrides = {}) => ({
  customerId: 1,
  contactId: 1,
  vehicleId: 1,
  driverId: null,
  departureAddressId: 1,
  arrivalAddressId: 2,
  departureTime: "2025-01-01T10:00:00Z",
  garageDepartureTime: "2025-01-01T09:00:00Z",
  expectedArrivalTime: "2025-01-01T11:00:00Z",
  passengerCount: 10,
  description: null,
  stopAddressIds: [],
  status: "PLANNED",
  ...overrides,
});

describe("parseCreateTransportInput", () => {
  it("elfogadja az érvényes fuvart", () => {
    expect(() => parseCreateTransportInput(createTransport())).not.toThrow();
  });

  it("elutasítja ha a kiállási idő későbbi mint az indulási idő", () => {
    expect(() =>
      parseCreateTransportInput(
        createTransport({
          departureTime: "2025-01-01T10:00:00Z",
          garageDepartureTime: "2025-01-01T10:01:00Z",
        }),
      ),
    ).toThrow("A kiállási idő nem lehet későbbi az indulási időnél.");
  });

  it("elutasítja az ismétlődő köztes megállókat", () => {
    expect(() =>
      parseCreateTransportInput(
        createTransport({
          stopAddressIds: [3, 3],
        }),
      ),
    ).toThrow("Ugyanaz a köztes megálló csak egyszer szerepelhet.");
  });
});
