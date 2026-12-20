import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../supabase", () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

// Verify no /api/auth/* network calls occur in local demo auth mode
const fetchSpy = vi.fn();
vi.stubGlobal("fetch", fetchSpy);

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AuthProvider, useAuth } from "../auth-context";

describe("auth-context.tsx — Local Demo Auth (Unconfigured Supabase)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });
    vi.stubGlobal("sessionStorage", {
      getItem: () => null,
      setItem: () => undefined,
      removeItem: () => undefined,
    });
  });

  it("renders AuthProvider without calling /api/auth/me", () => {
    function Probe() {
      const { isAuthenticated } = useAuth();
      return <div>auth:{String(isAuthenticated)}</div>;
    }

    const html = renderToStaticMarkup(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    expect(html).toContain("auth:false");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
