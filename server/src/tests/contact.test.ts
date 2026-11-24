import { describe, expect, it } from "vitest";
import { parseCreateTransportContactInput } from "../utils/transport.validation.js";

const createContact = (overrides = {}) => ({
  name: "Teszt Elek",
  phone: "+36301234567",
  email: null,
  ...overrides,
});

describe("parseCreateTransportContactInput", () => {
  it("elfogadja az érvényes kapcsolattartót", () => {
    expect(
      parseCreateTransportContactInput(
        createContact({
          phone: null,
          email: "TEST@EXAMPLE.COM",
        }),
      ),
    ).toMatchObject({
      email: "test@example.com",
    });
  });

  it("elutasítja ha sem telefonszám sem email nincs megadva", () => {
    expect(() =>
      parseCreateTransportContactInput(
        createContact({
          phone: null,
          email: null,
        }),
      ),
    ).toThrow("Legalább telefonszám vagy e-mail-cím megadása kötelező.");
  });
});
