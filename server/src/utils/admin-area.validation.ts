export function validateAreaName(value: unknown):
  | {
      valid: true;
      name: string;
    }
  | {
      valid: false;
      message: string;
    } {
  const name = typeof value === "string" ? value.trim() : "";

  if (!name || name.length > 100) {
    return {
      valid: false,
      message:
        "A terület neve kötelező, és maximum  100 karakter hosszú lehet.",
    };
  }

  return {
    valid: true,
    name,
  };
}
