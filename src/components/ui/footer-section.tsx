"use client";

import * as React from "react";
import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

function Footerdemo() {
  return (
    <footer className="relative border-t border-white/10 bg-black text-white transition-colors duration-300">
      <div className="container mx-auto px-4 py-12 md:py-16 md:px-6 lg:px-8">
        <div className="grid gap-8 md:gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="size-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                <ShieldCheck className="size-5 text-black" />
              </div>
              <span className="text-xl font-black tracking-tight">ConsentIQ</span>
            </div>
            <p className="mb-3 text-sm font-semibold text-white/80">
              Understand Consent. Identify Risks. Maintain Evidence.
            </p>
            <p className="text-zinc-400 text-sm max-w-md leading-relaxed">
              An AI-powered consent intelligence platform helping business administrators and privacy reviewers simplify policies, surface transparency gaps, and keep traceable withdrawal records.
            </p>
          </div>

          <div>
            <h3 className="mb-4 md:mb-6 text-sm font-bold uppercase tracking-widest text-white/40">
              Workspace
            </h3>
            <nav className="space-y-2 md:space-y-3 text-sm font-medium">
              <Link
                to="/dashboard"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Dashboard
              </Link>
              <Link
                to="/policy-analysis"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Policy Analysis
              </Link>
              <Link
                to="/withdrawal-tracker"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Withdrawal Tracker
              </Link>
              <Link
                to="/settings"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Settings / About
              </Link>
            </nav>
          </div>

          <div>
            <h3 className="mb-4 md:mb-6 text-sm font-bold uppercase tracking-widest text-white/40">
              Overview
            </h3>
            <nav className="space-y-2 md:space-y-3 text-sm font-medium">
              <Link
                to="/#about"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Our Purpose
              </Link>
              <Link
                to="/#features"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Core Capabilities
              </Link>
              <Link
                to="/#faqs"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                FAQs
              </Link>
              <Link
                to="/login"
                className="block py-1 text-zinc-400 transition-colors hover:text-white"
              >
                Sign In
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-12 md:mt-16 flex flex-col items-center justify-between gap-3 md:gap-4 border-t border-white/5 pt-8 text-center md:flex-row">
          <p className="text-xs font-medium text-zinc-500">
            © 2026 ConsentIQ. Illustrative frontend workspace prepared for backend API integration.
          </p>
          <p className="text-[11px] text-zinc-500">
            AI screening observations are informational and not legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footerdemo };
