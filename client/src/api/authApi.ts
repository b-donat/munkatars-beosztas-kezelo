import { request } from "./apiClient";

import type { AuthResponse, AuthUser } from "../types/auth";

interface MsgResponse {
  msg: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export function forgotPassword(username: string): Promise<MsgResponse> {
  return request<MsgResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({
      username,
    }),
  });
}

export function verifyOtp(username: string, otp: string): Promise<MsgResponse> {
  return request<MsgResponse>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      username,
      otp,
    }),
  });
}

export function resetPassword(
  username: string,
  otp: string,
  newPassword: string,
): Promise<MsgResponse> {
  return request<MsgResponse>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({
      username,
      otp,
      newPassword,
    }),
  });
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
