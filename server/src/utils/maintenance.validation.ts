export function normalizeRequiredString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const normalizedValue = value.trim();

  return normalizedValue === "" ? null : normalizedValue;
}

export function normalizeNullableInteger(
  value: unknown,
): number | null | undefined {
  if (value === null || value === "" || value === undefined) {
    return null;
  }
  if (!Number.isInteger(value)) {
    return undefined;
  }
  return value as number;
}

export function normalizeOptionalString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const normalizedValue = value.trim();

  return normalizedValue === "" ? null : normalizedValue;
}

export function normalizePriority(value: unknown): number | null | undefined {
  if (value === null || value === "" || value === undefined) {
    return null;
  }

  if (
    !Number.isInteger(value) ||
    (value as number) > 7 ||
    (value as number) < 1
  ) {
    return undefined;
  }
  return value as number;
}

export function normalizeIntegerArray(value: unknown): number[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return [
    ...new Set(
      value.filter((item: unknown): item is number => Number.isInteger(item)),
    ),
  ];
}

export function normalizeOptionalDate(value: unknown): Date | undefined | null {
  if (value === undefined || value == null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    return undefined;
  }
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return undefined;
  }
  return parsedDate;
}
