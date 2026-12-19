import * as React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const result = await requestPasswordReset(email);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(
        result.error || "Unable to send password reset instructions right now."
      );
      return;
    }

    setSubmitted(true);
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
          Reset Password
        </h1>
        <p className="text-xs text-gray-400 mb-6 text-center leading-relaxed">
          Enter the email associated with your ConsentIQ account to receive reset instructions.
        </p>

        {submitted ? (
          <div className="w-full space-y-5 text-center">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <p className="text-xs text-emerald-200 leading-relaxed">
                If an account exists for <strong className="text-white">{email.trim()}</strong>, password reset instructions have been sent.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full inline-flex items-center justify-center bg-white/10 text-white font-medium px-5 py-3 rounded-full shadow hover:bg-white/20 transition text-sm"
            >
              Return to Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col w-full gap-4">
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
                  Sending...
                </>
              ) : (
                "Send reset link"
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
