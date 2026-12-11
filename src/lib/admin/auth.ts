import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { ADMIN_COOKIE } from "@/lib/admin/constants";

/**
 * Admin authentication.
 * - Credentials come only from the server environment: ADMIN_EMAIL and ADMIN_PASSWORD_HASH (scrypt, created with
 *   `node scripts/admin-hash.mjs`). Nothing is hard-coded and the password itself is never stored.
 * - Sessions are random 256-bit tokens in an HTTP-only, SameSite=Strict cookie; only their SHA-256 is stored.
 *   They expire after 8 hours, or 60 minutes without activity, and end when the credentials change.
 * - Failed logins are limited per IP, per email and globally (in-process; the app runs as one instance).
 */
const SESSION_MAX_MS = 8 * 60 * 60 * 1000;
const SESSION_IDLE_MS = 60 * 60 * 1000;
const FAIL_WINDOW_MS = 15 * 60 * 1000;

type Scrypt = { N: number; r: number; p: number; salt: Buffer; hash: Buffer };

function parseHash(stored: string): Scrypt | null {
  const parts = stored.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  if (![N, r, p].every((n) => Number.isInteger(n) && n > 0)) return null;
  const salt = Buffer.from(parts[4], "base64url");
  const hash = Buffer.from(parts[5], "base64url");
  if (salt.length < 16 || hash.length < 32) return null;
  return { N, r, p, salt, hash };
}

const derive = (password: string, s: Scrypt) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, s.salt, s.hash.length, { N: s.N, r: s.r, p: s.p, maxmem: 256 * s.N * s.r }, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );

// Used when the email does not match, so a wrong email costs the same time as a wrong password.
const DUMMY: Scrypt = { N: 32768, r: 8, p: 1, salt: randomBytes(16), hash: randomBytes(64) };

export function adminConfig(): { email: string; hash: Scrypt; tag: string } | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const raw = process.env.ADMIN_PASSWORD_HASH?.trim();
  const hash = raw ? parseHash(raw) : null;
  if (!email || !hash) return null;
  return { email, hash, tag: sha256(`${email}\n${raw}`).slice(0, 32) };
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

function safeEqual(a: string, b: string): boolean {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const cfg = adminConfig();
  if (!cfg) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), cfg.email);
  const key = await derive(password, emailOk ? cfg.hash : DUMMY);
  const target = emailOk ? cfg.hash.hash : DUMMY.hash;
  return emailOk && key.length === target.length && timingSafeEqual(key, target);
}

// ---------- failed-login limiter
const failures = new Map<string, number[]>();
const LIMITS: [prefix: string, max: number][] = [["ip", 5], ["email", 10], ["all", 50]];

function recent(key: string, now: number) {
  const list = (failures.get(key) ?? []).filter((t) => now - t < FAIL_WINDOW_MS);
  failures.set(key, list);
  return list;
}

/** Seconds until another attempt is allowed, or 0. */
export function loginBlockedFor(ip: string, email: string, now = Date.now()): number {
  const keys: Record<string, string> = { ip: `ip:${ip}`, email: `email:${email.toLowerCase()}`, all: "all" };
  let wait = 0;
  for (const [prefix, max] of LIMITS) {
    const list = recent(keys[prefix], now);
    if (list.length >= max) wait = Math.max(wait, Math.ceil((FAIL_WINDOW_MS - (now - list[0])) / 1000));
  }
  return wait;
}

export function recordLoginFailure(ip: string, email: string, now = Date.now()): void {
  for (const key of [`ip:${ip}`, `email:${email.toLowerCase()}`, "all"]) recent(key, now).push(now);
  if (failures.size > 5000) for (const [k, v] of failures) if (v.every((t) => now - t >= FAIL_WINDOW_MS)) failures.delete(k);
}

export function clearLoginFailures(ip: string): void {
  failures.delete(`ip:${ip}`);
}

// ---------- sessions
export function createSession(): { token: string; maxAgeSec: number } {
  const cfg = adminConfig();
  if (!cfg) throw new Error("admin not configured");
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const db = getDb();
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < ? OR last_seen_at < ?").run(now, now - SESSION_IDLE_MS);
  db.prepare("INSERT INTO admin_sessions (token_hash, credential_tag, created_at, last_seen_at, expires_at) VALUES (?, ?, ?, ?, ?)").run(
    sha256(token),
    cfg.tag,
    now,
    now,
    now + SESSION_MAX_MS,
  );
  return { token, maxAgeSec: SESSION_MAX_MS / 1000 };
}

export function sessionCookie(token: string, maxAgeSec: number) {
  return {
    name: ADMIN_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: maxAgeSec,
  };
}

/** The signed-in admin session for this request, or null. Server Components and Route Handlers. */
export async function getAdminSession(): Promise<{ createdAt: number } | null> {
  const cfg = adminConfig();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!cfg || !token || token.length > 100) return null;
  const db = getDb();
  const row = db.prepare("SELECT credential_tag, created_at, last_seen_at, expires_at FROM admin_sessions WHERE token_hash = ?").get(sha256(token)) as
    | { credential_tag: string; created_at: number; last_seen_at: number; expires_at: number }
    | undefined;
  const now = Date.now();
  if (!row || row.expires_at < now || now - row.last_seen_at > SESSION_IDLE_MS || row.credential_tag !== cfg.tag) {
    if (row) db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(sha256(token));
    return null;
  }
  if (now - row.last_seen_at > 30_000) db.prepare("UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?").run(now, sha256(token));
  return { createdAt: row.created_at };
}

export async function destroySession(): Promise<void> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(sha256(token));
}

// ---------- route guard
const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
export const adminJson = (body: unknown, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { ...noStore, ...headers } });

/** Same-origin check for state-changing requests (on top of the SameSite=Strict cookie). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) return req.headers.get("sec-fetch-site") === "same-origin";
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error response, or null when the request is from a signed-in admin (and same-origin for mutations). */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  if (req.method !== "GET" && req.method !== "HEAD" && !sameOrigin(req)) return adminJson({ error: "forbidden" }, 403);
  if (!(await getAdminSession())) return adminJson({ error: "unauthorized" }, 401);
  return null;
}
