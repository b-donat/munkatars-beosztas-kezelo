import type { UserRole } from "../types/auth";

export function getHomeRoute(role: UserRole): string {
  switch (role) {
    case "MAINTENANCE_MANAGER":
      return "/maintenance-manager";

    case "MAINTENANCE_WORKER":
      return "/maintenance";

    case "CLEANING_MANAGER":
    case "CLEANING_COORDINATOR":
      return "/cleaner-manager";

    case "CLEANER":
      return "/cleaner";

    case "DRIVER_MANAGER":
      return "/driver-manager";

    case "DRIVER":
      return "/driver";

    case "ADMIN":
      return "/admin";
  }
}
