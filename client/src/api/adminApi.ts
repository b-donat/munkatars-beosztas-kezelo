import type { UserRole } from "../types/auth";
import { request } from "./apiClient";

export interface AdminUser {
  id: number;
  username: string;
  lastName: string;
  firstName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface CreateAdminUserRequest {
  username: string;
  lastName: string;
  firstName: string;
  email: string;
  role: UserRole;
}

export function getAdminUsers(): Promise<AdminUser[]> {
  return request<AdminUser[]>("/api/admin/users");
}

export function setAdminUserStatus(
  userId: number,
  isActive: boolean,
): Promise<AdminUser> {
  return request<AdminUser>(`/api/admin/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      isActive,
    }),
  });
}

export function createAdminUser(
  values: CreateAdminUserRequest,
): Promise<AdminUser> {
  return request<AdminUser>("/api/admin/users", {
    method: "POST",

    body: JSON.stringify(values),
  });
}
