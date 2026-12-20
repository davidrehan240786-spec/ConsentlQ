import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    login: vi.fn(),
    bypassLogin: vi.fn(),
    register: vi.fn(),
    isAuthenticated: false,
    isInitializing: false,
  }),
}));

vi.mock("@/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: null,
}));

import { AuthSplitPage } from "@/components/ui/animated-characters-auth-page";

describe("AuthSplitPage — Unified Login & Signup", () => {
  it("renders Login mode on /login with exact copy and links", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route element={<AuthSplitPage />}>
            <Route path="/login" element={null} />
            <Route path="/signup" element={null} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(html).toContain("Welcome back");
    expect(html).toContain("Sign in to your ConsentIQ workspace");
    expect(html).toContain("Log In");
    expect(html).toContain("Forgot password?");
    expect(html).toContain("Sign Up");
    expect(html).toContain("Back to ConsentIQ");
    expect(html).toContain("Show password");
    expect(html).not.toContain("Full Name");
  });

  it("renders Signup mode on /signup with exact copy and links", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/signup"]}>
        <Routes>
          <Route element={<AuthSplitPage />}>
            <Route path="/login" element={null} />
            <Route path="/signup" element={null} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(html).toContain("Create an account");
    expect(html).toContain("Register for ConsentIQ access");
    expect(html).toContain("Full Name");
    expect(html).toContain("Sign Up");
    expect(html).toContain("Already have an account?");
    expect(html).toContain("Log In");
    expect(html).toContain("Back to Login");
    expect(html).toContain("Show password");
  });
});
