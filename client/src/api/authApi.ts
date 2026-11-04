import { request } from "./apiClient";

import type { AuthResponse, AuthUser } from "../types/auth";

export interface LoginRequest {
  username: string;
  password: string;
}

export function login(values: LoginRequest): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function logout(): Promise<void> {
  return request<void>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getSessionUser(): Promise<AuthUser> {
  const res = await request<AuthResponse>("/api/auth/session");
  return res.user;
}
