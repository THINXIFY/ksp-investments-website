import type { SQLInputValue } from "node:sqlite";
import { getDb } from "@/lib/admin/db";

/**
 * Private document request log (ADMIN-01). Every valid email submitted to the document request form is written here
 * immediately, before any code is sent, and then updated as the request progresses. Only the email address, times
 * and statuses are stored: never the one-time code (or its hash), the IP address or anything else.
 *
 * Tracking never blocks a visitor: every write is wrapped, and a failure is only logged.
 * Records older than DOC_REQUESTS_RETENTION_DAYS (default 365) are deleted automatically.
 */
export type OtpStatus = "pending" | "verified" | "failed" | "not_sent";
export type DeliveryStatus = "pending" | "sending" | "sent" | "failed" | "not_sent";

const retentionDays = () => {
  const n = Math.floor(Number(process.env.DOC_REQUESTS_RETENTION_DAYS));
  return n > 0 ? n : 365;
};

let lastPrune = 0;
function prune(now: number) {
  if (now - lastPrune < 60 * 60 * 1000) return;
  lastPrune = now;
  getDb().prepare("DELETE FROM doc_requests WHERE created_at < ?").run(now - retentionDays() * 86_400_000);
}

function safely<T>(what: string, fn: () => T): T | null {
  try {
    return fn();
  } catch (e) {
    console.error(`[doc-requests] ${what} failed`, e);
    return null;
  }
}

/** Records a submission and returns its id (null if the database is unavailable). */
export function recordSubmission(email: string): number | null {
  return safely("record", () => {
    const now = Date.now();
    prune(now);
    const r = getDb().prepare("INSERT INTO doc_requests (email, created_at, updated_at) VALUES (?, ?, ?)").run(email, now, now);
    return Number(r.lastInsertRowid);
  });
}

/** Code sent: link the request to its verification challenge. */
export function linkChallenge(id: number | null, challengeId: string, expiresAt: number): void {
  if (id == null) return;
  safely("link", () =>
    getDb().prepare("UPDATE doc_requests SET challenge_id = ?, otp_expires_at = ?, updated_at = ? WHERE id = ?").run(challengeId, expiresAt, Date.now(), id),
  );
}

/** The code was never sent (service not configured, rate limited, delivery failure...). */
export function markNotSent(id: number | null, reason: string): void {
  if (id == null) return;
  safely("not-sent", () =>
    getDb()
      .prepare("UPDATE doc_requests SET otp_status = 'not_sent', delivery_status = 'not_sent', note = ?, updated_at = ? WHERE id = ?")
      .run(reason, Date.now(), id),
  );
}

export function recordResend(challengeId: string, expiresAt: number): void {
  safely("resend", () =>
    getDb()
      .prepare("UPDATE doc_requests SET resend_count = resend_count + 1, otp_expires_at = ?, updated_at = ? WHERE challenge_id = ?")
      .run(expiresAt, Date.now(), challengeId),
  );
}

export function setOtpStatus(challengeId: string, status: "verified" | "failed"): void {
  safely("otp", () => {
    const now = Date.now();
    getDb()
      .prepare("UPDATE doc_requests SET otp_status = ?, verified_at = CASE WHEN ? = 'verified' THEN COALESCE(verified_at, ?) ELSE verified_at END, updated_at = ? WHERE challenge_id = ?")
      .run(status, status, now, now, challengeId);
  });
}

export function setDeliveryStatus(challengeId: string, status: DeliveryStatus, note?: string): void {
  safely("delivery", () => {
    const now = Date.now();
    getDb()
      .prepare("UPDATE doc_requests SET delivery_status = ?, delivered_at = CASE WHEN ? = 'sent' THEN ? ELSE delivered_at END, note = COALESCE(?, note), updated_at = ? WHERE challenge_id = ?")
      .run(status, status, now, note ?? null, now, challengeId);
  });
}

// ---------- dashboard queries (Europe/Malta calendar days)
export const TIME_ZONE = "Europe/Malta";

function tzOffsetMs(ms: number): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(ms));
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second) - (ms - (ms % 1000));
}

/** YYYY-MM-DD of `ms` in Malta. */
export function maltaDate(ms: number): string {
  return new Date(ms + tzOffsetMs(ms)).toISOString().slice(0, 10);
}

/** UTC ms at 00:00 Malta time on the given YYYY-MM-DD (null if invalid). */
export function maltaDayStart(ymd: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (Number.isNaN(guess)) return null;
  let t = guess - tzOffsetMs(guess);
  const off = tzOffsetMs(t);
  if (guess - off !== t) t = guess - off;
  return t;
}

const addDays = (ymd: string, days: number) => new Date(Date.parse(`${ymd}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export type RangeKey = "today" | "7d" | "30d" | "all" | "custom";
export const SORT_COLUMNS = { created_at: "created_at", email: "email", otp_status: "otp_status", delivery_status: "delivery_status" } as const;

export interface RequestFilters {
  q: string;
  range: RangeKey;
  from: string;
  to: string;
  verification: "all" | "verified" | "unverified";
  sort: keyof typeof SORT_COLUMNS;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
}

export function parseFilters(params: URLSearchParams): RequestFilters {
  const pick = <T extends string>(v: string | null, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
  const date = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  return {
    q: (params.get("q") ?? "").trim().toLowerCase().slice(0, 254),
    range: pick(params.get("range"), ["today", "7d", "30d", "all", "custom"] as const, "all"),
    from: date(params.get("from")),
    to: date(params.get("to")),
    verification: pick(params.get("verification"), ["all", "verified", "unverified"] as const, "all"),
    sort: pick(params.get("sort"), Object.keys(SORT_COLUMNS) as (keyof typeof SORT_COLUMNS)[], "created_at"),
    dir: pick(params.get("dir"), ["asc", "desc"] as const, "desc"),
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    pageSize: Number(pick(params.get("pageSize"), ["10", "25", "50", "100"] as const, "25")),
  };
}

function where(f: RequestFilters, now = Date.now()): { sql: string; args: SQLInputValue[] } {
  const clauses: string[] = [];
  const args: SQLInputValue[] = [];
  const today = maltaDate(now);
  let from: number | null = null;
  let to: number | null = null;
  if (f.range === "today") from = maltaDayStart(today);
  else if (f.range === "7d") from = maltaDayStart(addDays(today, -6));
  else if (f.range === "30d") from = maltaDayStart(addDays(today, -29));
  else if (f.range === "custom") {
    if (f.from) from = maltaDayStart(f.from);
    if (f.to) to = maltaDayStart(addDays(f.to, 1));
  }
  if (from != null) {
    clauses.push("created_at >= ?");
    args.push(from);
  }
  if (to != null) {
    clauses.push("created_at < ?");
    args.push(to);
  }
  if (f.q) {
    clauses.push("email LIKE ? ESCAPE '\\'");
    args.push(`%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
  }
  if (f.verification === "verified") clauses.push("otp_status = 'verified'");
  if (f.verification === "unverified") clauses.push("otp_status <> 'verified'");
  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", args };
}

export interface RequestRow {
  id: number;
  email: string;
  createdAt: number;
  otpStatus: OtpStatus | "expired";
  verifiedAt: number | null;
  deliveryStatus: DeliveryStatus;
  deliveredAt: number | null;
  resendCount: number;
  note: string | null;
}

const SELECT = `SELECT id, email, created_at AS createdAt,
  CASE WHEN otp_status = 'pending' AND otp_expires_at IS NOT NULL AND otp_expires_at < ? THEN 'expired' ELSE otp_status END AS otpStatus,
  verified_at AS verifiedAt, delivery_status AS deliveryStatus, delivered_at AS deliveredAt, resend_count AS resendCount, note
  FROM doc_requests`;

export function queryRequests(f: RequestFilters) {
  const db = getDb();
  const now = Date.now();
  prune(now);
  const w = where(f, now);
  const counts = db.prepare(`SELECT COUNT(*) AS total, COUNT(DISTINCT email) AS unique_emails FROM doc_requests ${w.sql}`).get(...w.args) as {
    total: number;
    unique_emails: number;
  };
  const pages = Math.max(1, Math.ceil(counts.total / f.pageSize));
  const page = Math.min(f.page, pages);
  const rows = db
    .prepare(`${SELECT} ${w.sql} ORDER BY ${SORT_COLUMNS[f.sort]} ${f.dir === "asc" ? "ASC" : "DESC"}, id ${f.dir === "asc" ? "ASC" : "DESC"} LIMIT ? OFFSET ?`)
    .all(now, ...w.args, f.pageSize, (page - 1) * f.pageSize) as unknown as RequestRow[];
  return { rows, total: counts.total, uniqueEmails: counts.unique_emails, page, pages, pageSize: f.pageSize };
}

export function exportRows(f: RequestFilters): RequestRow[] {
  const w = where(f);
  return getDb().prepare(`${SELECT} ${w.sql} ORDER BY created_at DESC, id DESC`).all(Date.now(), ...w.args) as unknown as RequestRow[];
}

export function requestStats() {
  const db = getDb();
  const now = Date.now();
  const todayStart = maltaDayStart(maltaDate(now)) ?? 0;
  const weekStart = maltaDayStart(addDays(maltaDate(now), -6)) ?? 0;
  const s = db
    .prepare(
      `SELECT COUNT(*) AS total, COUNT(DISTINCT email) AS uniqueEmails,
        COALESCE(SUM(created_at >= ?), 0) AS today, COALESCE(SUM(created_at >= ?), 0) AS last7,
        COALESCE(SUM(otp_status = 'verified'), 0) AS verified, COALESCE(SUM(delivery_status = 'sent'), 0) AS delivered
       FROM doc_requests`,
    )
    .get(todayStart, weekStart) as { total: number; uniqueEmails: number; today: number; last7: number; verified: number; delivered: number };
  return {
    total: Number(s.total),
    uniqueEmails: Number(s.uniqueEmails),
    today: Number(s.today),
    last7: Number(s.last7),
    verified: Number(s.verified),
    delivered: Number(s.delivered),
    unverified: Number(s.total) - Number(s.verified),
    retentionDays: retentionDays(),
  };
}

/** Deletes the given records and overwrites them on disk (secure_delete + WAL checkpoint). */
export function deleteRequests(ids: number[]): number {
  const db = getDb();
  const clean = [...new Set(ids.filter((n) => Number.isSafeInteger(n) && n > 0))].slice(0, 1000);
  if (!clean.length) return 0;
  const r = db.prepare(`DELETE FROM doc_requests WHERE id IN (${clean.map(() => "?").join(",")})`).run(...clean);
  db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
  return Number(r.changes);
}

// ---------- CSV (RFC 4180, Excel-friendly, formula injection neutralised)
function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  // A leading = + - @ (or tab / CR) would be evaluated as a formula by spreadsheet apps: prefix with an apostrophe.
  if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const maltaTime = (ms: number | null) =>
  ms == null ? "" : new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, dateStyle: "short", timeStyle: "medium" }).format(new Date(ms));

export function toCsv(rows: RequestRow[]): string {
  const header = ["ID", "Email", "Submitted (Malta time)", "Submitted (UTC)", "OTP verification", "Verified at (Malta time)", "Document delivery", "Delivered at (Malta time)", "Code resends", "Note"];
  const lines = rows.map((r) =>
    [r.id, r.email, maltaTime(r.createdAt), new Date(r.createdAt).toISOString(), r.otpStatus, maltaTime(r.verifiedAt), r.deliveryStatus, maltaTime(r.deliveredAt), r.resendCount, r.note ?? ""]
      .map(csvCell)
      .join(","),
  );
  return `﻿${[header.map(csvCell).join(","), ...lines].join("\r\n")}\r\n`;
}
