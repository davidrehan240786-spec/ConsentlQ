import * as React from "react";
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./supabase";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  authenticated?: boolean;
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
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const DEMO_SESSION_KEY = "consentiq_demo_user";
const BYPASS_SESSION_KEY = "consentiq_bypass_user";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapSupabaseUser(sbUser: User | null | undefined): AuthUser | null {
  if (!sbUser?.id || !sbUser?.email) return null;
  const metaName =
    typeof sbUser.user_metadata?.name === "string"
      ? sbUser.user_metadata.name.trim()
      : undefined;
  return {
    id: sbUser.id,
    email: sbUser.email,
    name: metaName || undefined,
    authenticated: true,
  };
}

function saveDemoSession(user: AuthUser): void {
  try {
    localStorage.setItem(
      DEMO_SESSION_KEY,
      JSON.stringify({ ...user, authenticated: true })
    );
  } catch {
    // ignore storage errors
  }
}

function loadDemoSession(): AuthUser | null {
  try {
    const raw =
      localStorage.getItem(DEMO_SESSION_KEY) ??
      sessionStorage.getItem(BYPASS_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed?.email && parsed?.authenticated !== false) {
      return {
        id: parsed.id || "demo-user",
        email: parsed.email,
        name: parsed.name,
        authenticated: true,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function clearDemoSession(): void {
  try {
    localStorage.removeItem(DEMO_SESSION_KEY);
    sessionStorage.removeItem(BYPASS_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const refreshSession = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session?.user) {
        clearDemoSession();
        setUser(mapSupabaseUser(data.session.user));
      } else {
        setUser(null);
      }
      setIsInitializing(false);
      return;
    }

    setUser(loadDemoSession());
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    void refreshSession();

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(mapSupabaseUser(session?.user));
        setIsInitializing(false);
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        const mapped = mapSupabaseUser(data.user);
        if (!mapped) {
          return {
            ok: false,
            error: "Authentication succeeded without a valid user profile.",
          };
        }
        clearDemoSession();
        setUser(mapped);
        return { ok: true };
      }

      const trimmedEmail = email.trim() || "demo@consentiq.local";
      const demoUser: AuthUser = {
        id: "demo-user",
        email: trimmedEmail,
        name: trimmedEmail.split("@")[0] || "Demo User",
        authenticated: true,
      };
      saveDemoSession(demoUser);
      setUser(demoUser);
      setIsInitializing(false);
      return { ok: true };
    },
    []
  );

  const bypassLogin = useCallback((email?: string) => {
    if (isSupabaseConfigured) {
      return;
    }
    const trimmedEmail = email?.trim() || "preview@consentiq.local";
    const previewUser: AuthUser = {
      id: "demo-user",
      email: trimmedEmail,
      name: trimmedEmail.split("@")[0] || "Preview User",
      authenticated: true,
    };
    saveDemoSession(previewUser);
    setUser(previewUser);
    setIsInitializing(false);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
          },
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        if (!data.session) {
          return {
            ok: false,
            error:
              "Account created. Please check your email to confirm your address before signing in.",
          };
        }
        clearDemoSession();
        setUser(mapSupabaseUser(data.user));
        return { ok: true };
      }

      const trimmedEmail = email.trim();
      const trimmedName = name.trim() || trimmedEmail.split("@")[0] || "Demo User";
      const demoUser: AuthUser = {
        id: "demo-user",
        email: trimmedEmail,
        name: trimmedName,
        authenticated: true,
      };
      saveDemoSession(demoUser);
      setUser(demoUser);
      setIsInitializing(false);
      return { ok: true };
    },
    []
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<AuthResult> => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );
        if (error) {
          return { ok: false, error: error.message };
        }
        return { ok: true };
      }

      return { ok: true };
    },
    []
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthResult> => {
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          error: "Password update requires Supabase authentication to be configured.",
        };
      }
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },
    []
  );

  const logout = useCallback(async () => {
    clearDemoSession();
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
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
        updatePassword,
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
