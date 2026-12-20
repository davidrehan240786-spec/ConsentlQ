import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";

const authState = {
  isAuthenticated: false,
  isInitializing: false,
};

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => authState,
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div data-redirect={to}>Redirect:{to}</div>,
  };
});

import { ProtectedRoute } from "@/components/ProtectedRoute";

describe("ProtectedRoute — Authentication Guard", () => {
  it("renders session loading state while initializing", () => {
    authState.isInitializing = true;
    authState.isAuthenticated = false;

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <ProtectedRoute>
          <div>Private Dashboard</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(html).toContain("Checking session...");
    expect(html).not.toContain("Private Dashboard");
  });

  it("redirects unauthenticated users to /login", () => {
    authState.isInitializing = false;
    authState.isAuthenticated = false;

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/login" element={<div>Login Screen</div>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div>Private Dashboard</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(html).toContain("Redirect:/login");
    expect(html).not.toContain("Private Dashboard");
  });

  it("renders protected children when authenticated", () => {
    authState.isInitializing = false;
    authState.isAuthenticated = true;

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <ProtectedRoute>
          <div>Private Dashboard</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(html).toContain("Private Dashboard");
  });
});
