import * as React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    const result = await updatePassword(password);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error || "Unable to update password right now.");
      return;
    }

    setUpdated(true);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#121212] relative overflow-hidden w-full px-4 py-8 sm:py-12">
      <div className="pointer-events-none absolute top-1/4 -left-24 size-72 rounded-full bg-white/[0.04] blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 -right-24 size-72 rounded-full bg-blue-500/[0.05] blur-[100px]" />

      <div className="relative z-10 w-full max-w-sm mb-5 sm:mb-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 min-h-[40px] text-xs font-medium text-gray-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          Back to Sign in
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-sm rounded-3xl bg-gradient-to-r from-[#ffffff10] to-[#121212] backdrop-blur-sm border border-white/10 shadow-2xl p-6 sm:p-8 flex flex-col items-center"
      >
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 mb-5 shadow-lg">
          <ShieldCheck className="w-6 h-6 text-white" />
        </div>

        <h1 className="text-2xl font-semibold text-white mb-1 text-center tracking-tight">
          Set New Password
        </h1>
        <p className="text-xs text-gray-400 mb-6 text-center leading-relaxed">
          Enter a new password for your ConsentIQ account.
        </p>

        {updated ? (
          <div className="w-full space-y-5 text-center">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <p className="text-xs text-emerald-200 leading-relaxed">
                Your password has been updated.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/dashboard", { replace: true })}
              className="w-full inline-flex items-center justify-center bg-white/10 text-white font-medium px-5 py-3 rounded-full shadow hover:bg-white/20 transition text-sm"
            >
              Continue to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col w-full gap-4">
            <input
              aria-label="New password"
              placeholder="New password (min 8 chars)"
              type="password"
              autoComplete="new-password"
              value={password}
              disabled={isSubmitting}
              className="w-full min-h-[44px] px-4 sm:px-5 py-3 rounded-xl bg-white/10 text-white placeholder-gray-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 transition disabled:opacity-60"
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
            />

            <input
              aria-label="Confirm new password"
              placeholder="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              disabled={isSubmitting}
              className="w-full min-h-[44px] px-4 sm:px-5 py-3 rounded-xl bg-white/10 text-white placeholder-gray-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 transition disabled:opacity-60"
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError("");
              }}
            />

            {error && (
              <div
                role="alert"
                className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 text-left leading-relaxed"
              >
                {error}
              </div>
            )}

            <hr className="border-white/10" />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-white/10 text-white font-medium px-5 py-3 rounded-full shadow hover:bg-white/20 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update password"
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
