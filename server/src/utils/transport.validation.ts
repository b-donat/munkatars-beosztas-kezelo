export type VehicleType = "CAR" | "MINIBUS" | "BUS";

export interface CreateVehicleInput {
  licensePlate: string;
  vehicleType: VehicleType;
  capacity: number;
}

const vehicleTypes: readonly VehicleType[] = ["CAR", "MINIBUS", "BUS"];

const LICENSE_PLATE_PATTERN = /^[A-Z0-9-]+$/;

const MAX_VEHICLE_CAPACITY = 100;

function isVehicleType(value: unknown): value is VehicleType {
  return (
    typeof value === "string" && vehicleTypes.includes(value as VehicleType)
  );
}

export function parseCreateVehicleInput(body: unknown): CreateVehicleInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Érvénytelen kérés.");
  }

  const input = body as Record<string, unknown>;

  const licensePlate =
    typeof input.licensePlate === "string"
      ? input.licensePlate.trim().toUpperCase()
      : "";

  if (!licensePlate) {
    throw new Error("A rendszám megadása kötelező.");
  }

  if (licensePlate.length > 15) {
    throw new Error("A rendszám legfeljebb 15 karakter lehet.");
  }

  if (!LICENSE_PLATE_PATTERN.test(licensePlate)) {
    throw new Error(
      "A rendszám csak betűket, számokat és kötőjelet tartalmazhat.",
    );
  }

  if (!isVehicleType(input.vehicleType)) {
    throw new Error("Érvénytelen járműtípus.");
  }

  if (
    typeof input.capacity !== "number" ||
    !Number.isSafeInteger(input.capacity) ||
    input.capacity < 1 ||
    input.capacity > MAX_VEHICLE_CAPACITY
  ) {
    throw new Error(
      `A férőhelyek száma 1 és ${MAX_VEHICLE_CAPACITY} közötti egész szám lehet.`,
    );
  }

  return {
    licensePlate,
    vehicleType: input.vehicleType,
    capacity: input.capacity,
  };
}

export interface CreateTransportAddressInput {
  name: string;
  country: string;
  postalCode: string;
  city: string;
  street: string;
  houseNumber: string;
  locationDetail: string;
}

function getRequiredString(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
  maxLength: number,
): string {
  const value = input[fieldName];

  if (typeof value !== "string") {
    throw new Error(`${label} megadása kötelező.`);
  }

  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new Error(`${label} megadása kötelező.`);
  }

  if (normalizedValue.length > maxLength) {
    throw new Error(`${label} legfeljebb ${maxLength} karakter lehet.`);
  }

  return normalizedValue;
}

export function parseCreateTransportAddressInput(
  body: unknown,
): CreateTransportAddressInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Érvénytelen kérés.");
  }

  const input = body as Record<string, unknown>;

  let locationDetail = "";

  if (input.locationDetail !== undefined) {
    if (typeof input.locationDetail !== "string") {
      throw new Error("Érvénytelen helyszínrészlet.");
    }

    locationDetail = input.locationDetail.trim();

    if (locationDetail.length > 255) {
      throw new Error("A helyszínrészlet legfeljebb 255 karakter lehet.");
    }
  }

  return {
    name: getRequiredString(input, "name", "A helyszín neve", 255),
    country: getRequiredString(input, "country", "Az ország", 50),
    postalCode: getRequiredString(input, "postalCode", "Az irányítószám", 10),
    city: getRequiredString(input, "city", "A település", 100),
    street: getRequiredString(input, "street", "A közterület", 100),
    houseNumber: getRequiredString(input, "houseNumber", "A házszám", 20),
    locationDetail,
  };
}
