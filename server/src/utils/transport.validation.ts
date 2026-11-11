export type VehicleType = "CAR" | "MINIBUS" | "BUS";

export interface CreateVehicleInput {
  licensePlate: string;
  vehicleType: VehicleType;
  capacity: number;
}

export type TransportStatus = "PLANNED" | "COMPLETED" | "CANCELLED";

const transportStatuses: readonly TransportStatus[] = [
  "PLANNED",
  "COMPLETED",
  "CANCELLED",
];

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

export interface CreateTransportInput {
  customerId: number;
  contactId: number;
  vehicleId: number;
  driverId: number | null;

  departureAddressId: number;
  arrivalAddressId: number;

  departureTime: Date;
  garageDepartureTime: Date | null;
  expectedArrivalTime: Date | null;

  passengerCount: number;
  description: string | null;
  stopAddressIds: number[];

  status: TransportStatus;
}

function getPositiveInteger(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
): number {
  const value = input[fieldName];

  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${label} érvénytelen.`);
  }

  return value;
}

function getOptionalPositiveInteger(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
): number | null {
  const value = input[fieldName];

  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${label} érvénytelen.`);
  }

  return value;
}

function getRequiredDate(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
): Date {
  const value = input[fieldName];

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} megadása kötelező.`);
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error(`${label} érvénytelen.`);
  }

  return parsedDate;
}

function getOptionalDate(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
): Date | null {
  const value = input[fieldName];

  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new Error(`${label} érvénytelen.`);
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error(`${label} érvénytelen.`);
  }

  return parsedDate;
}

export function parseCreateTransportInput(body: unknown): CreateTransportInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Érvénytelen kérés.");
  }

  const input = body as Record<string, unknown>;

  const departureTime = getRequiredDate(
    input,
    "departureTime",
    "Az indulási idő",
  );

  const garageDepartureTime = getOptionalDate(
    input,
    "garageDepartureTime",
    "A kiállási idő",
  );

  const expectedArrivalTime = getOptionalDate(
    input,
    "expectedArrivalTime",
    "A várható érkezési idő",
  );

  if (
    garageDepartureTime &&
    garageDepartureTime.getTime() > departureTime.getTime()
  ) {
    throw new Error("A kiállási idő nem lehet későbbi az indulási időnél.");
  }

  if (
    expectedArrivalTime &&
    expectedArrivalTime.getTime() < departureTime.getTime()
  ) {
    throw new Error(
      "A várható érkezési idő nem lehet korábbi az indulási időnél.",
    );
  }

  const passengerCount = getPositiveInteger(
    input,
    "passengerCount",
    "Az utaslétszám",
  );

  const rawStopAddressIds = input.stopAddressIds ?? [];

  if (!Array.isArray(rawStopAddressIds)) {
    throw new Error("A köztes megállók listája érvénytelen.");
  }

  if (
    !rawStopAddressIds.every(
      (value) =>
        typeof value === "number" && Number.isSafeInteger(value) && value > 0,
    )
  ) {
    throw new Error("A köztes megállók listája érvénytelen.");
  }

  if (new Set(rawStopAddressIds).size !== rawStopAddressIds.length) {
    throw new Error("Ugyanaz a köztes megálló csak egyszer szerepelhet.");
  }

  const rawDescription = input.description;

  if (
    rawDescription !== undefined &&
    rawDescription !== null &&
    typeof rawDescription !== "string"
  ) {
    throw new Error("A megjegyzés érvénytelen.");
  }

  const description =
    typeof rawDescription === "string" ? rawDescription.trim() || null : null;

  if (description && description.length > 20) {
    throw new Error("A megjegyzés legfeljebb 20 karakter lehet.");
  }

  const departureAddressId = getPositiveInteger(
    input,
    "departureAddressId",
    "Az indulási cím",
  );

  const arrivalAddressId = getPositiveInteger(
    input,
    "arrivalAddressId",
    "Az érkezési cím",
  );

  if (
    rawStopAddressIds.includes(departureAddressId) ||
    rawStopAddressIds.includes(arrivalAddressId)
  ) {
    throw new Error(
      "A köztes megálló nem lehet azonos az indulási vagy érkezési címmel.",
    );
  }

  return {
    customerId: getPositiveInteger(input, "customerId", "A megrendelő"),
    contactId: getPositiveInteger(input, "contactId", "A kapcsolattartó"),
    vehicleId: getPositiveInteger(input, "vehicleId", "A jármű"),
    driverId: getOptionalPositiveInteger(input, "driverId", "A sofőr"),

    departureAddressId,
    arrivalAddressId,

    departureTime,
    garageDepartureTime,
    expectedArrivalTime,

    passengerCount,
    description,
    stopAddressIds: rawStopAddressIds,

    status: getTransportStatus(input),
  };
}

export interface CreateTransportCustomerInput {
  name: string;
}

export function parseCreateTransportCustomerInput(
  body: unknown,
): CreateTransportCustomerInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Érvénytelen kérés.");
  }

  const input = body as Record<string, unknown>;

  return {
    name: getRequiredString(input, "name", "A csapat neve", 255),
  };
}

export interface CreateTransportContactInput {
  name: string;
  phone: string | null;
  email: string | null;
}

function getOptionalString(
  input: Record<string, unknown>,
  fieldName: string,
  label: string,
  maxLength: number,
): string | null {
  const value = input[fieldName];

  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new Error(`${label} érvénytelen.`);
  }

  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return null;
  }

  if (normalizedValue.length > maxLength) {
    throw new Error(`${label} legfeljebb ${maxLength} karakter lehet.`);
  }

  return normalizedValue;
}

export function parseCreateTransportContactInput(
  body: unknown,
): CreateTransportContactInput {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Érvénytelen kérés.");
  }

  const input = body as Record<string, unknown>;

  const phone = getOptionalString(input, "phone", "A telefonszám", 25);

  const email = getOptionalString(input, "email", "Az e-mail-cím", 255);

  if (!phone && !email) {
    throw new Error("Legalább telefonszám vagy e-mail-cím megadása kötelező.");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Érvénytelen e-mail-cím.");
  }

  return {
    name: getRequiredString(input, "name", "A kapcsolattartó neve", 255),
    phone,
    email: email?.toLowerCase() ?? null,
  };
}

function getTransportStatus(input: Record<string, unknown>): TransportStatus {
  const value = input.status;

  if (
    typeof value !== "string" ||
    !transportStatuses.includes(value as TransportStatus)
  ) {
    throw new Error("Érvénytelen vagy hiányzó fuvarstátusz.");
  }

  return value as TransportStatus;
}
