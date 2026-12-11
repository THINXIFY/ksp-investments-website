"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/brand/BrandWordmark";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "The email or password is incorrect.",
  rate_limited: "Too many attempts. Please wait a few minutes and try again.",
  not_configured: "Admin access is not configured on this server yet.",
  forbidden: "This request was blocked. Reload the page and try again.",
};

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(configured ? "" : MESSAGES.not_configured);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (res.ok) {
        router.replace("/admin/dashboard");
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string; retryAfter?: number };
      const base = MESSAGES[data.error ?? ""] ?? "Sign-in failed. Please try again.";
      setError(data.error === "rate_limited" && data.retryAfter ? `Too many attempts. Try again in ${Math.ceil(data.retryAfter / 60)} min.` : base);
      setPassword("");
    } catch {
      setError("The server could not be reached. Check your connection and try again.");
    }
    setBusy(false);
  }

  const field =
    "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[15px] text-brand-porcelain outline-none transition placeholder:text-brand-silver/60 focus:border-brand-jade/70 focus:bg-white/[0.06] focus:ring-4 focus:ring-brand-jade/15";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_-10%,rgba(112,187,165,0.14),transparent_60%),radial-gradient(50rem_36rem_at_-10%_110%,rgba(0,59,55,0.6),transparent_60%)]" />
      <div className="relative w-full max-w-[420px]">
        <div className="mb-10 flex flex-col items-center gap-5 text-center">
          <BrandLogo className="h-9 w-auto" priority />
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-brand-jade">Private administration</p>
        </div>
        <form onSubmit={submit} noValidate className="rounded-3xl border border-white/[0.08] bg-brand-obsidian/80 p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-9">
          <h1 className="text-2xl font-normal tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-brand-silver">Authorised administrators only.</p>

          <label className="mt-7 block text-[13px] font-medium text-brand-porcelain/90" htmlFor="admin-email">
            Email
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </label>
          <label className="mt-5 block text-[13px] font-medium text-brand-porcelain/90" htmlFor="admin-password">
            Password
            <span className="relative block">
              <input id="admin-password" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} pr-20`} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 mt-1 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs text-brand-silver transition hover:text-brand-porcelain" aria-pressed={show}>
                {show ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          <p role="alert" aria-live="polite" className={`mt-5 min-h-5 text-sm ${error ? "text-[#f0a3a3]" : ""}`}>{error}</p>

          <button type="submit" disabled={busy || !configured || !email || !password} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-jade px-5 py-3.5 text-[15px] font-medium text-brand-carbon transition hover:bg-[#82c8b3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-jade disabled:cursor-not-allowed disabled:opacity-50">
            {busy && <span className="size-4 animate-spin rounded-full border-2 border-brand-carbon/30 border-t-brand-carbon" aria-hidden />}
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-8 text-center text-xs text-brand-silver/70">Protected area. Access attempts are rate-limited and logged.</p>
      </div>
    </main>
  );
}
