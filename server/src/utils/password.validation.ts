export interface PasswordValidationResult {
  valid: boolean;
  msg?: string;
}

export function passwordValidate(password: string): PasswordValidationResult {
  if (password.length < 12) {
    return {
      valid: false,
      msg: "A jelszónak legalább 12 karakter hosszúnak kell lennie.",
    };
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, msg: "A jelszónak tartalmaznia kell kisbetűt." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, msg: "A jelszónak tartalmaznia kell nagybetűt." };
  }

  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      msg: "A jelszónak tartalmaznia kell számot.",
    };
  }

  if (!/[^a-zA-Z0-9]/.test(password)) {
    return {
      valid: false,
      msg: "A jelszónak tartalmaznia kell speciális karaktert.",
    };
  }
  return {
    valid: true,
  };
}
