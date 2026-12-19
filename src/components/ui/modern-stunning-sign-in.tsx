"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  FileSearch,
  AlertTriangle,
  ClipboardList,
  History,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface LocationState {
  from?: { pathname?: string };
}

const SignIn1 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bypassLogin, isAuthenticated, isInitializing } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, isInitializing, navigate, redirectTo]);

  const handleSignIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);
    bypassLogin(email);
    setIsSubmitting(false);
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#121212] relative overflow-hidden w-full px-4 py-8 sm:py-12">
      {/* Subtle ambient background glow matching the dark glass theme */}
      <div className="pointer-events-none absolute top-1/4 -left-24 size-72 rounded-full bg-white/[0.04] blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 -right-24 size-72 rounded-full bg-emerald-500/[0.05] blur-[100px]" />

      {/* Back to landing link */}
      <div className="relative z-10 w-full max-w-sm mb-5 sm:mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[40px] text-xs font-medium text-gray-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          Back to ConsentIQ
        </Link>
      </div>

      {/* Centered glass card */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-sm rounded-3xl bg-gradient-to-r from-[#ffffff10] to-[#121212] backdrop-blur-sm border border-white/10 shadow-2xl p-6 sm:p-8 flex flex-col items-center"
      >
        {/* Logo */}
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mb-5 shadow-lg">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-white mb-1 text-center tracking-tight">
          ConsentIQ
        </h1>
        <p className="text-xs text-gray-400 mb-6 text-center">
          Sign in to your consent intelligence workspace
        </p>

        {/* Form */}
        <form onSubmit={handleSignIn} noValidate className="flex flex-col w-full gap-4">
          <div className="w-full flex flex-col gap-3">
            <input
              aria-label="Email address"
              placeholder="Email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isSubmitting}
              className="w-full min-h-[44px] px-4 sm:px-5 py-3 rounded-xl bg-white/10 text-white placeholder-gray-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 transition disabled:opacity-60"
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
            />

            <div className="relative w-full">
              <input
                aria-label="Password"
                placeholder="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                disabled={isSubmitting}
                className="w-full min-h-[44px] pl-4 sm:pl-5 pr-12 py-3 rounded-xl bg-white/10 text-white placeholder-gray-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 transition disabled:opacity-60"
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white transition-colors p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs text-gray-400 hover:text-white underline-offset-4 hover:underline transition-colors py-1"
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <div
                role="alert"
                className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 text-left leading-relaxed"
              >
                {error}
              </div>
            )}
          </div>

          <hr className="border-white/10" />

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-white/10 text-white font-medium px-5 py-3 rounded-full shadow hover:bg-white/20 transition mb-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>

            <div className="w-full text-center mt-2">
              <span className="text-xs text-gray-400">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="underline text-white/80 hover:text-white transition-colors"
                >
                  Sign up
                </Link>
              </span>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Capability overview badges */}
      <div className="relative z-10 mt-10 flex flex-col items-center text-center max-w-sm">
        <p className="text-gray-400 text-xs sm:text-sm mb-3">
          Understand Consent. Identify Risks. Maintain Evidence.
        </p>
        <div className="flex -space-x-2">
          {[
            { Icon: FileSearch, label: "Policy Analysis" },
            { Icon: AlertTriangle, label: "Risk Screening" },
            { Icon: ClipboardList, label: "Withdrawal Tracker" },
            { Icon: History, label: "Audit Trail" },
          ].map(({ Icon, label }) => (
            <div
              key={label}
              title={label}
              className="w-8 h-8 rounded-full border-2 border-[#181824] bg-[#232526] flex items-center justify-center text-white/75"
            >
              <Icon className="w-3.5 h-3.5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export { SignIn1 };

export default SignIn1;
