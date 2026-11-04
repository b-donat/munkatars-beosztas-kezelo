import { createContext, useContext } from "react";

import type { AuthUser } from "../types/auth";

export type AuthStatus = "loading" | "anonymous" | "authenticated";

export interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;

  login: (username: string, password: string) => Promise<AuthUser>;

  logout: () => Promise<void>;

  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("hiba: a useAuth csak AuthProvider-en belül használható");
  }
  return context;
}
