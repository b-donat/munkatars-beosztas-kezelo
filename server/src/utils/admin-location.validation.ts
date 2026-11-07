export function validateLocationDetails(values: {
  name: unknown;
  areaId: unknown;
}):
  | {
      valid: true;
      values: {
        name: string;
        areaId: number;
      };
    }
  | {
      valid: false;
      message: string;
    } {
  const name = typeof values.name === "string" ? values.name.trim() : "";

  if (!name) {
    return {
      valid: false,
      message: "A helyszín neve kötelező.",
    };
  }

  if (name.length > 100) {
    return {
      valid: false,
      message: "A helyszín neve legfeljebb 100 karakter lehet.",
    };
  }

  const areaId = Number(values.areaId);

  if (!Number.isInteger(areaId) || areaId < 1) {
    return {
      valid: false,
      message: "Érvénytelen területazonosító.",
    };
  }

  return {
    valid: true,
    values: {
      name,
      areaId,
    },
  };
}
