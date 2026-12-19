import * as React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="min-h-[100dvh] bg-[#000000] text-white flex flex-col items-center justify-center gap-4 px-4">
        <div className="size-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center animate-pulse">
          <ShieldCheck className="size-6 text-white" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-white/40 font-semibold">
          Checking session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
