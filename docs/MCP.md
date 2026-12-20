# MCP Servers — ConsentIQ

**As of:** 20 December 2026

---

## 1. Repository Configuration

ConsentIQ itself does **not** ship or require an application-level MCP server in production. Runtime features depend solely on Supabase (Auth, PostgreSQL, Edge Functions), Google Gemini (`v1beta` REST API), and the browser's Gmail compose URL handoff.

---

## 2. Development-Time Tooling Status

| Tool / MCP | Purpose | Status in This Environment |
| --- | --- | --- |
| **Chrome DevTools MCP** (`browser` subagent) | Live browser E2E, visual, and responsive auditing | `BLOCKED` — requires Chrome remote debugging (`chrome://inspect/#remote-debugging`) to create `DevToolsActivePort` |
| **GSD Core** (`.agents/gsd-core/`, `.agents/skills/gsd-*`) | Structured planning, debugging, and verification workflows | Installed in `.agents/` |
| **Unslop** (`.agents/skills/unslop/SKILL.md`) | UI craft and anti-slop refinement guidelines | Installed in `.agents/` |
| **GRAVITAS** (`.agents/skills/gravitas/SKILL.md`) | Task contracts, allowed write scope, evidence-backed verification | Installed in `.agents/` |

No Supabase MCP server is assumed or required by this repository. All database schema changes live in `supabase/migrations/001_initial_schema.sql`.
