import { useCallback, useState, useEffect, type ReactNode } from "react";

import {
  getSessionUser,
  login as loginRequest,
  logout as logoutRequest,
} from "../api/authApi";

import type { AuthUser } from "../types/auth";

import { AuthContext, type AuthStatus } from "./authContext";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const sessionUser = await getSessionUser();

        if (active) {
          setUser(sessionUser);
          setStatus("authenticated");
        }
      } catch {
        if (active) {
          setUser(null);
          setStatus("anonymous");
        }
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  async function login(username: string, password: string): Promise<AuthUser> {
    const res = await loginRequest({
      username,
      password,
    });

    setUser(res.user);
    setStatus("authenticated");

    return res.user;
  }

  const clearSession = useCallback(() => {
    setUser(null);
    setStatus("anonymous");
  }, []);

  async function logout(): Promise<void> {
    await logoutRequest();

    clearSession();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login,
        logout,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
