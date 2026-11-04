import type { UserRole } from "../types/auth";

const UserRoleLabels: Record<UserRole, string> = {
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
  return UserRoleLabels[role];
}
