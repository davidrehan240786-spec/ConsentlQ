import * as React from "react";
import { createContext, useContext, useState, useEffect, useCallback } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  bypassLogin: (email?: string) => void;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const BYPASS_SESSION_KEY = "consentiq_bypass_user";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function authRequest<T>(
  path: string,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      credentials: "include",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (!response.ok) {
      let message =
        response.status === 404
          ? "Authentication service endpoint is not configured on the backend."
          : response.status === 401
          ? "Invalid email or password."
          : `Authentication request failed (${response.status}).`;

      if (isJson) {
        try {
          const payload = await response.json();
          if (payload?.error || payload?.message) {
            message = String(payload.error || payload.message);
          }
        } catch {
          // ignore parse errors
        }
      }

      return { ok: false, status: response.status, error: message };
    }

    if (!isJson) {
      return {
        ok: false,
        status: response.status,
        error: "Authentication service is not connected (expected JSON response).",
      };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Unable to reach the authentication server. Please verify the backend API is running.",
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const refreshSession = useCallback(async () => {
    const res = await authRequest<{ user?: AuthUser | null }>("/api/auth/me", {
      method: "GET",
    });

    if (res.ok && res.data?.user?.id && res.data?.user?.email) {
      sessionStorage.removeItem(BYPASS_SESSION_KEY);
      setUser(res.data.user);
    } else {
      try {
        const stored = sessionStorage.getItem(BYPASS_SESSION_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as AuthUser;
          if (parsed?.id && parsed?.email) {
            setUser(parsed);
            setIsInitializing(false);
            return;
          }
        }
      } catch {
        // ignore storage errors
      }
      setUser(null);
    }
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const res = await authRequest<{ user?: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password }),
    });

    if (res.ok === false) {
      return { ok: false, error: res.error };
    }

    if (!res.data?.user?.id || !res.data?.user?.email) {
      return {
        ok: false,
        error: "Authentication server did not return a valid user session.",
      };
    }

    sessionStorage.removeItem(BYPASS_SESSION_KEY);
    setUser(res.data.user);
    return { ok: true };
  }, []);

  // Temporary login bypass so users can enter without filling in credentials.
  const bypassLogin = useCallback((email?: string) => {
    const trimmedEmail = email?.trim() || "preview@consentiq.local";
    const previewUser: AuthUser = {
      id: "preview-user",
      email: trimmedEmail,
      name: trimmedEmail.split("@")[0] || "Preview User",
    };
    try {
      sessionStorage.setItem(BYPASS_SESSION_KEY, JSON.stringify(previewUser));
    } catch {
      // ignore storage errors
    }
    setUser(previewUser);
    setIsInitializing(false);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const res = await authRequest<{ user?: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (res.ok === false) {
        return { ok: false, error: res.error };
      }

      if (!res.data?.user?.id || !res.data?.user?.email) {
        return {
          ok: false,
          error: "Registration completed without an active session response.",
        };
      }

      setUser(res.data.user);
      return { ok: true };
    },
    []
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<AuthResult> => {
      const res = await authRequest<{ ok?: boolean; message?: string }>(
        "/api/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      if (res.ok === false) {
        return { ok: false, error: res.error };
      }

      return { ok: true };
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      sessionStorage.removeItem(BYPASS_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    await authRequest<{ ok?: boolean }>("/api/auth/logout", {
      method: "POST",
    });
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isInitializing,
        login,
        bypassLogin,
        register,
        requestPasswordReset,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
