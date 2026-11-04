export type UserRole =
  | "ADMIN"
  | "CLEANING_MANAGER"
  | "CLEANING_COORDINATOR"
  | "CLEANER"
  | "MAINTENANCE_MANAGER"
  | "MAINTENANCE_WORKER"
  | "DRIVER_MANAGER"
  | "DRIVER";

export interface AuthUser {
  id: number;
  username: string;
  lastName: string;
  firstName: string;
  role: UserRole;
}

export interface AuthResponse {
  user: AuthUser;
}
