import type { UserRole } from "@prisma/client";

const ALLOWED_USER_ROLES: UserRole[] = [
  "ADMIN",
  "CLEANING_MANAGER",
  "CLEANING_COORDINATOR",
  "CLEANER",
  "MAINTENANCE_MANAGER",
  "MAINTENANCE_WORKER",
  "DRIVER_MANAGER",
  "DRIVER",
];

interface UserDetailsInput {
  lastName: unknown;
  firstName: unknown;
  email: unknown;
  role: unknown;
}

interface ValidUserDetails {
  lastName: string;
  firstName: string;
  email: string;
  role: UserRole;
}

type UserDetailsValidationResult =
  | {
      valid: true;
      values: ValidUserDetails;
    }
  | {
      valid: false;
      message: string;
    };

export function validateUserDetails(
  input: UserDetailsInput,
): UserDetailsValidationResult {
  const lastName =
    typeof input.lastName === "string" ? input.lastName.trim() : "";

  const firstName =
    typeof input.firstName === "string" ? input.firstName.trim() : "";

  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";

  const role = typeof input.role === "string" ? input.role : "";

  if (!lastName || lastName.length > 100) {
    return {
      valid: false,
      message: "Érvénytelen vezetéknév.",
    };
  }

  if (!firstName || firstName.length > 100) {
    return {
      valid: false,
      message: "Érvénytelen keresztnév.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      message: "Érvénytelen e-mail-cím.",
    };
  }

  if (!ALLOWED_USER_ROLES.includes(role as UserRole)) {
    return {
      valid: false,
      message: "Érvénytelen szerepkör.",
    };
  }

  return {
    valid: true,
    values: {
      lastName,
      firstName,
      email,
      role: role as UserRole,
    },
  };
}

export function validateUsername(value: unknown):
  | {
      valid: true;
      username: string;
    }
  | {
      valid: false;
      message: string;
    } {
  const username = typeof value === "string" ? value.trim() : "";

  if (username.length < 3 || username.length > 32) {
    return {
      valid: false,
      message: "A felhasználónévnek 3 és 32 karakter közöttinek kell lennie.",
    };
  }

  return {
    valid: true,
    username,
  };
}

