import type { UserRole } from "../types/auth";

export const USER_ROLES: UserRole[] = [
  "ADMIN",
  "CLEANING_MANAGER",
  "CLEANING_COORDINATOR",
  "CLEANER",
  "DRIVER_MANAGER",
  "DRIVER",
  "MAINTENANCE_MANAGER",
  "MAINTENANCE_WORKER",
];

const userRoleLabels: Record<UserRole, string> = {
  ADMIN: "Admin",

  CLEANING_MANAGER: "Takarításvezető",
  CLEANING_COORDINATOR: "Takarítási koordinátor",
  CLEANER: "Takarító",

  MAINTENANCE_MANAGER: "Karbantartásvezető",
  MAINTENANCE_WORKER: "Karbantartó",

  DRIVER_MANAGER: "Szállításvezető",
  DRIVER: "Sofőr",
};

export function formatUserRole(role: UserRole): string {
  return userRoleLabels[role];
}
