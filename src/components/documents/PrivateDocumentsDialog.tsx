"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clock3, FileLock2, Loader2, Mail, RotateCw, ShieldCheck, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/brand/BrandWordmark";
import { CodeInput } from "@/components/documents/CodeInput";

type View = "email" | "otp" | "success" | "failure" | "unavailable";
type Busy = "sending" | "verifying" | "resending" | "retrying" | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

const STEPS = [
  { title: "Verify your email", short: "Email" },
  { title: "Enter the code", short: "Code" },
  { title: "Receive the documents", short: "Documents" },
] as const;

const stepOf = (v: View) => (v === "email" || v === "unavailable" ? 0 : v === "otp" ? 1 : 2);

/** Verification errors that end the current request: a new code has to be requested. */
const RESTART = new Set(["expired", "too_many_attempts", "not_found"]);

const VERIFY_ERRORS: Record<string, string> = {
  invalid_code: "That code is not correct. Please check it and try again.",
  expired: "This code has expired. Please request a new one.",
  too_many_attempts: "Too many incorrect attempts. Please request a new code.",
  not_found: "This request is no longer valid. Please request a new code.",
  rate_limited: "Too many attempts. Please wait a moment and try again.",
};

async function post(path: string, body: Record<string, unknown>) {
  try {
    const res = await fetch(`/api/request-documents/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: res.ok, status: res.status, data, retryAfter: Number(res.headers.get("Retry-After")) || 0 };
  } catch {
    return { ok: false, status: 0, data: { error: "network" } as Record<string, unknown>, retryAfter: 0 };
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const primary =
  "group/btn flex min-h-[3.25rem] w-full items-center justify-between gap-3 rounded-full bg-brand-obsidian py-1.5 pl-6 pr-1.5 text-[0.9375rem] font-medium text-brand-white transition-colors duration-300 hover:bg-brand-forest disabled:cursor-not-allowed disabled:opacity-60";
const ghost =
  "flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-full px-6 text-[0.9375rem] text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/15 transition-colors duration-300 hover:bg-brand-white hover:ring-brand-obsidian/35";
const heading = "font-brand-ui text-[clamp(1.5rem,1.25rem+1vw,2rem)] leading-[1.08] tracking-[-0.03em] text-brand-obsidian";
const lead = "brand-body mt-3 text-[0.9375rem] text-[#4a4f4e]";

function Dot({ busy }: { busy: boolean }) {
  return (
    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-white/10 text-brand-jade transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0.5">
      {busy ? <Loader2 strokeWidth={1.8} className="size-4 animate-spin motion-reduce:animate-none" /> : <ArrowRight strokeWidth={1.8} className="size-4" />}
    </span>
  );
}

/**
 * Private documents dialog (DOC-01). A split layout: a dark brand panel with the three-step progress on the left (a
 * compact header with a segmented bar on phones) and the active step on a light panel on the right. It drives the
 * existing OTP API (/api/request-documents/start | verify | resend) and only reports success when the server answers
 * `status: "sent"` for the delivery.
 */
export function PrivateDocumentsDialog({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<View>("email");
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [busy, setBusy] = useState<Busy>(null);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [emailError, setEmailError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [restart, setRestart] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  /** Set only when the development server answers in preview mode (no email is sent). */
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  const card = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const step = stepOf(view);

  const go = (next: View, d: "next" | "prev" = "next") => {
    setDir(d);
    setView(next);
  };

  // Open: lock page scroll; close: restore it and return focus to the opener.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
      opener?.focus?.();
    };
  }, []);

  // Each step: focus its first meaningful control.
  useEffect(() => {
    const el = content.current;
    const target =
      el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>("input:not([tabindex='-1'])") ?? el?.querySelector<HTMLElement>("button:not([disabled])");
    target?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab" || !card.current) return;
    const nodes = Array.from(card.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  /* ------------------------------ actions ------------------------------ */

  const start = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError(null);
    setBusy("sending");
    const r = await post("start", { email: value, website });
    setBusy(null);
    if (r.ok && typeof r.data.requestId === "string") {
      setRequestId(r.data.requestId);
      setPreviewCode(r.data.preview === true && typeof r.data.previewCode === "string" ? r.data.previewCode : null);
      setCode("");
      setCodeError(null);
      setRestart(false);
      setNotice(null);
      setCooldown(Number(r.data.cooldownSeconds) || 60);
      go("otp");
      return;
    }
    const err = String(r.data.error ?? "");
    if (err === "not_configured" || err === "documents_unavailable") go("unavailable");
    else if (err === "invalid_email") setEmailError("Please enter a valid email address.");
    else if (err === "rate_limited") setEmailError("Too many requests. Please wait a little before trying again.");
    else setEmailError("We could not send the code just now. Please try again.");
  };

  const verify = async (value = code) => {
    if (!requestId || busy) return;
    if (!/^\d{6}$/.test(value)) {
      setCodeError("Please enter all six digits.");
      return;
    }
    setCodeError(null);
    setNotice(null);
    setBusy("verifying");
    const r = await post("verify", { requestId, code: value });
    setBusy(null);
    if (r.ok && r.data.status === "sent") return go("success");
    if (r.ok && r.data.status === "failed") return go("failure");
    const err = String(r.data.error ?? "");
    if (err === "in_progress") return go("failure");
    if (err === "not_configured") return go("unavailable");
    const left = Number(r.data.attemptsLeft);
    setCode("");
    window.setTimeout(() => content.current?.querySelector<HTMLInputElement>("[data-otp-digit='0']")?.focus(), 60);
    setRestart(RESTART.has(err));
    setCodeError(
      err === "invalid_code" && left > 0
        ? `${VERIFY_ERRORS.invalid_code} ${left} ${left === 1 ? "attempt" : "attempts"} left.`
        : (VERIFY_ERRORS[err] ?? "Something went wrong. Please try again."),
    );
  };

  const resend = async () => {
    if (!requestId || cooldown > 0 || busy) return;
    setBusy("resending");
    setNotice(null);
    const r = await post("resend", { requestId });
    setBusy(null);
    if (r.ok) {
      setCode("");
      setCodeError(null);
      setRestart(false);
      setCooldown(Number(r.data.cooldownSeconds) || 60);
      setNotice("A new code is on its way. Earlier codes no longer work.");
      return;
    }
    const err = String(r.data.error ?? "");
    if (err === "rate_limited") {
      setCooldown(r.retryAfter || 60);
      setCodeError("Please wait before requesting another code.");
    } else if (err === "not_found") {
      setRestart(true);
      setCodeError(VERIFY_ERRORS.not_found);
    } else if (err === "not_configured") go("unavailable");
    else setCodeError("We could not send a new code. Please try again shortly.");
  };

  /** Delivery retry: the challenge is already verified, so the server re-sends without needing the code again. */
  const retry = async () => {
    if (!requestId) return;
    setBusy("retrying");
    const r = await post("verify", { requestId, code });
    setBusy(null);
    if (r.ok && r.data.status === "sent") go("success");
  };

  const newRequest = () => {
    setRequestId(null);
    setCode("");
    setCodeError(null);
    setRestart(false);
    setNotice(null);
    go("email", "prev");
  };

  /* ------------------------------ render ------------------------------ */

  const anim = dir === "next" ? "step-next" : "step-prev";

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-6" onKeyDown={onKeyDown}>
      <div aria-hidden onClick={close} className="absolute inset-0 bg-[rgba(12,14,14,0.72)] backdrop-blur-[6px] [animation:brand-fade_0.35s_ease-out_both]" />

      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pd-heading"
        className="relative flex max-h-[94dvh] w-full max-w-[38rem] flex-col overflow-hidden rounded-t-[1.75rem] bg-brand-porcelain shadow-[0_60px_120px_-40px_rgba(0,0,0,0.65)] motion-safe:[animation:step-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] sm:max-h-[92dvh] sm:rounded-[2rem]"
      >
        {/* Header: brand, title and a horizontal three-step progress. */}
        <header className="on-dark relative isolate shrink-0 overflow-hidden bg-[linear-gradient(150deg,#181818_0%,#1d2a2b_60%,#003b37_140%)] px-6 pb-6 pt-5 text-brand-white sm:px-9 sm:pb-7 sm:pt-7">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-28 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.22),transparent)]" />
          <div className="flex items-center justify-between gap-4">
            <BrandLogo sizes="190px" className="h-7 w-auto" />
            <button type="button" onClick={close} disabled={!!busy} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-white/[0.06] text-brand-white/80 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/[0.12] hover:text-brand-white disabled:opacity-40">
              <X strokeWidth={1.6} className="size-[1.125rem]" />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-jade/15 text-brand-jade ring-1 ring-inset ring-brand-jade/25">
              <FileLock2 strokeWidth={1.5} className="size-[1.375rem]" />
            </span>
            <div>
              <p className="font-brand-ui text-[1.375rem] leading-tight tracking-[-0.02em] sm:text-[1.5rem]">Private Documents</p>
              <p className="mt-0.5 text-sm text-brand-white/55">Verified access, delivered to your inbox.</p>
            </div>
          </div>

          <ol className="mt-7 flex items-start" aria-label="Progress">
            {STEPS.map((s, i) => {
              const done = i < step || view === "success";
              const current = i === step && !done;
              return (
                <li key={s.title} aria-current={current ? "step" : undefined} className={`flex items-start ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
                  <span className="flex flex-col items-center gap-2">
                    <span
                      className={`font-brand-ui grid size-8 place-items-center rounded-full text-[0.8125rem] transition-colors duration-500 ${
                        done ? "bg-brand-jade text-brand-obsidian" : current ? "bg-brand-white text-brand-obsidian shadow-[0_0_0_5px_rgba(112,187,165,0.22)]" : "bg-white/[0.06] text-brand-white/45 ring-1 ring-inset ring-white/12"
                      }`}
                    >
                      {done ? <Check aria-hidden strokeWidth={2.4} className="size-4" /> : i + 1}
                    </span>
                    <span className={`whitespace-nowrap text-center text-[0.75rem] leading-tight ${done || current ? "text-brand-white" : "text-brand-white/45"}`}>{s.short}</span>
                  </span>
                  {i < STEPS.length - 1 ? (
                    <span aria-hidden className="mx-3 mt-4 h-px flex-1 overflow-hidden bg-white/12">
                      <span className={`block h-full origin-left bg-brand-jade transition-transform duration-700 ease-out-expo ${done ? "scale-x-100" : "scale-x-0"}`} />
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </header>

        {/* Step panel. */}
        <div className="relative min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-7 sm:px-9 sm:pb-9 sm:pt-8">

          <div ref={content} key={view} className={anim}>
            {view === "email" && (
              <form onSubmit={start} noValidate>
                <h2 id="pd-heading" className={heading}>
                  Request access
                </h2>
                <p className={lead}>Enter your email address. We will send a six-digit code to confirm it, then email the documents to you.</p>

                <label htmlFor="pd-email" className="font-brand-ui mt-7 block text-sm text-brand-obsidian">
                  Email address
                </label>
                <div className={`mt-2 flex items-center gap-3 rounded-2xl bg-brand-white px-4 ring-1 ring-inset transition-shadow duration-300 focus-within:shadow-[0_0_0_4px_rgba(112,187,165,0.22)] focus-within:ring-brand-forest ${emailError ? "ring-[#c0533f]/70" : "ring-brand-obsidian/12"}`}>
                  <Mail aria-hidden strokeWidth={1.5} className="size-[1.125rem] shrink-0 text-brand-obsidian/65" />
                  <input
                    id="pd-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    aria-invalid={!!emailError || undefined}
                    aria-describedby={emailError ? "pd-email-error" : "pd-email-note"}
                    placeholder="name@company.com"
                    disabled={busy === "sending"}
                    className="h-14 min-w-0 flex-1 bg-transparent text-[1rem] text-brand-obsidian outline-none placeholder:text-brand-obsidian/35"
                  />
                </div>
                {/* Honeypot: hidden from people and assistive technology. */}
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                </div>
                <p id="pd-email-error" role="alert" className={`text-sm text-[#a8432f] ${emailError ? "mt-2" : "sr-only"}`}>
                  {emailError}
                </p>

                <button type="submit" disabled={busy === "sending"} className={`${primary} mt-4`}>
                  {busy === "sending" ? "Sending code…" : "Send verification code"}
                  <Dot busy={busy === "sending"} />
                </button>

                <p id="pd-email-note" className="mt-4 text-center text-[0.8125rem] leading-relaxed text-[#5f6564]">
                  Your address is used to send the code and the documents. See our{" "}
                  <Link href="/privacy-policy" onClick={onClose} className="text-brand-obsidian underline decoration-brand-jade underline-offset-4 hover:text-brand-forest">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}

            {view === "otp" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void verify();
                }}
                noValidate
              >
                <h2 id="pd-heading" className={heading}>
                  Check your inbox
                </h2>
                <p className={lead}>
                  Enter the six-digit code we sent to <span className="font-medium text-brand-obsidian [overflow-wrap:anywhere]">{email.trim()}</span>.
                </p>
                <button type="button" onClick={newRequest} disabled={!!busy} className="mt-2 inline-flex items-center gap-1.5 text-sm text-brand-forest underline decoration-brand-jade/60 underline-offset-4 hover:text-brand-obsidian disabled:opacity-50">
                  <ArrowLeft aria-hidden strokeWidth={1.8} className="size-3.5" />
                  Use a different email
                </button>

                {previewCode ? (
                  <p className="mt-5 rounded-2xl bg-[#fff6e0] px-4 py-3 text-[0.8125rem] leading-relaxed text-[#6b5313] ring-1 ring-inset ring-[#e8c766]/60">
                    <span className="font-medium">Local preview:</span> email is not set up, so no code was sent. Use <span className="font-brand-ui tracking-[0.08em] text-brand-obsidian">{previewCode}</span>.
                  </p>
                ) : null}

                <div className="mt-7">
                  <CodeInput
                    value={code}
                    onChange={(v) => {
                      setCode(v);
                      if (codeError && !restart) setCodeError(null);
                    }}
                    onComplete={(v) => void verify(v)}
                    disabled={busy === "verifying" || restart}
                    invalid={!!codeError}
                  />
                </div>

                <div aria-live="polite" className="mt-3 min-h-5 text-sm">
                  {codeError ? <p className="text-[#a8432f]">{codeError}</p> : notice ? <p className="text-brand-forest">{notice}</p> : null}
                </div>

                {restart ? (
                  <button type="button" data-autofocus onClick={newRequest} className={`${primary} mt-5`}>
                    Request a new code
                    <Dot busy={false} />
                  </button>
                ) : (
                  <div className="mt-5 space-y-4">
                    <button type="submit" disabled={busy === "verifying" || code.length < 6} className={primary}>
                      {busy === "verifying" ? "Verifying…" : "Verify and send"}
                      <Dot busy={busy === "verifying"} />
                    </button>
                    <p className="flex items-center justify-center gap-2 text-sm text-[#5f6564]">
                      <Clock3 aria-hidden strokeWidth={1.6} className="size-4" />
                      {cooldown > 0 ? (
                        <span>
                          Resend in <span className="font-brand-ui tabular-nums text-brand-obsidian">{fmt(cooldown)}</span>
                        </span>
                      ) : (
                        <button type="button" onClick={resend} disabled={!!busy} className="text-brand-forest underline decoration-brand-jade/60 underline-offset-4 hover:text-brand-obsidian disabled:opacity-50">
                          {busy === "resending" ? "Sending…" : "Resend code"}
                        </button>
                      )}
                    </p>
                  </div>
                )}
              </form>
            )}

            {view === "success" && (
              <div>
                <span className="relative grid size-16 place-items-center rounded-full bg-brand-forest text-brand-jade">
                  <span aria-hidden className="absolute inset-0 rounded-full ring-8 ring-brand-jade/15" />
                  <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path className="rd-check" d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <p className="font-brand-ui mt-7 text-xs uppercase tracking-[0.16em] text-brand-forest">Complete</p>
                <h2 id="pd-heading" className={`${heading} mt-2`}>
                  Documents sent
                </h2>
                <p className={lead}>
                  The documents have been sent to <span className="font-medium text-brand-obsidian [overflow-wrap:anywhere]">{email.trim()}</span>.
                </p>
                {previewCode ? (
                  <p className="mt-5 rounded-2xl bg-[#fff6e0] px-4 py-3 text-[0.8125rem] leading-relaxed text-[#6b5313] ring-1 ring-inset ring-[#e8c766]/60">
                    <span className="font-medium">Local preview:</span> no email was sent. With email and the KSP documents set up, the documents are delivered at this step.
                  </p>
                ) : (
                  <p className="mt-5 flex gap-3 rounded-2xl bg-brand-white p-4 text-[0.875rem] leading-relaxed text-[#4a4f4e] ring-1 ring-inset ring-brand-obsidian/[0.06]">
                    <Mail aria-hidden strokeWidth={1.6} className="mt-0.5 size-4 shrink-0 text-brand-forest" />
                    Please check your inbox. If it has not arrived within a few minutes, look in your spam, junk or promotions folder.
                  </p>
                )}
                <button type="button" data-autofocus onClick={onClose} className={`${primary} mt-8`}>
                  Close
                  <Dot busy={false} />
                </button>
              </div>
            )}

            {view === "failure" && (
              <div>
                <span className="grid size-14 place-items-center rounded-full bg-[#f6e6e1] text-[#a8432f]">
                  <AlertTriangle aria-hidden strokeWidth={1.6} className="size-6" />
                </span>
                <h2 id="pd-heading" className={`${heading} mt-6`}>
                  Delivery did not complete
                </h2>
                <p className={lead}>Your email address is verified, but the documents could not be sent. You can try again without a new code, or contact us directly.</p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <button type="button" data-autofocus onClick={retry} disabled={busy === "retrying"} className={primary}>
                    {busy === "retrying" ? "Retrying…" : "Try again"}
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-white/10 text-brand-jade">
                      {busy === "retrying" ? <Loader2 strokeWidth={1.8} className="size-4 animate-spin motion-reduce:animate-none" /> : <RotateCw strokeWidth={1.8} className="size-4" />}
                    </span>
                  </button>
                  <Link href="/contact#enquiry-form" onClick={onClose} className={ghost}>
                    Contact us
                  </Link>
                </div>
              </div>
            )}

            {view === "unavailable" && (
              <div>
                <span className="grid size-14 place-items-center rounded-full bg-brand-white text-brand-forest ring-1 ring-inset ring-brand-obsidian/[0.08]">
                  <FileLock2 aria-hidden strokeWidth={1.5} className="size-6" />
                </span>
                <h2 id="pd-heading" className={`${heading} mt-6`}>
                  Online requests are unavailable
                </h2>
                <p className={lead}>
                  Private documents cannot be requested online at the moment. Please write to{" "}
                  {BRAND.contact.email ? (
                    <a href={`mailto:${BRAND.contact.email}`} className="font-medium text-brand-obsidian underline decoration-brand-jade underline-offset-4 [overflow-wrap:anywhere] hover:text-brand-forest">
                      {BRAND.contact.email}
                    </a>
                  ) : (
                    "us"
                  )}{" "}
                  and we will follow up personally.
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <Link href="/contact#enquiry-form" onClick={onClose} data-autofocus className={primary}>
                    Contact us
                    <Dot busy={false} />
                  </Link>
                  <button type="button" onClick={onClose} className={ghost}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-brand-obsidian/[0.07] bg-brand-white px-6 py-3.5 text-[0.75rem] text-[#5f6564] sm:px-9">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-forest" />
            One-time code, valid for a limited time
          </span>
          <span className="inline-flex items-center gap-2">
            <Mail aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-forest" />
            Sent only to the address you verify
          </span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
