import { DatabaseSync } from "node:sqlite";
import { chmodSync, mkdirSync } from "node:fs";
import path from "node:path";

/**
 * Admin database (SQLite, built into Node.js 22.13+). One connection per process; the app runs as a single PM2
 * instance. On the server ADMIN_DB_PATH points into shared/data/ (mode 750, owned by the app user), outside every
 * release, so deployments and rollbacks never touch it. Locally it defaults to ./.data/admin.db (git-ignored).
 *
 * secure_delete overwrites deleted rows with zeros; deletions also checkpoint the WAL (see doc-requests.ts).
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS doc_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  challenge_id TEXT,
  otp_status TEXT NOT NULL DEFAULT 'pending',
  otp_expires_at INTEGER,
  verified_at INTEGER,
  delivery_status TEXT NOT NULL DEFAULT 'pending',
  delivered_at INTEGER,
  resend_count INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS doc_requests_created ON doc_requests(created_at);
CREATE INDEX IF NOT EXISTS doc_requests_email ON doc_requests(email);
CREATE INDEX IF NOT EXISTS doc_requests_challenge ON doc_requests(challenge_id);
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  credential_tag TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  type TEXT NOT NULL,
  detail TEXT
);
`;

const g = globalThis as unknown as { __kspAdminDb?: DatabaseSync };

export function adminDbPath(): string {
  return path.resolve(process.env.ADMIN_DB_PATH || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "admin.db"));
}

export function getDb(): DatabaseSync {
  if (g.__kspAdminDb) return g.__kspAdminDb;
  const file = adminDbPath();
  mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true, mode: 0o750 });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA secure_delete=ON; PRAGMA busy_timeout=5000;");
  db.exec(SCHEMA);
  try {
    chmodSync(/*turbopackIgnore: true*/ file, 0o600);
  } catch {
    /* not fatal: the folder itself is private */
  }
  g.__kspAdminDb = db;
  return db;
}

export function logEvent(type: string, detail?: string): void {
  try {
    const db = getDb();
    db.prepare("INSERT INTO admin_events (at, type, detail) VALUES (?, ?, ?)").run(Date.now(), type, detail ?? null);
    // Keep the activity log small.
    db.prepare("DELETE FROM admin_events WHERE id <= (SELECT id FROM admin_events ORDER BY id DESC LIMIT 1 OFFSET 500)").run();
  } catch (e) {
    console.error("[admin] could not log event", e);
  }
}

export function recentEvents(limit = 8): { at: number; type: string; detail: string | null }[] {
  // node:sqlite rows have a null prototype: copy them into plain objects (they are passed to Client Components).
  return getDb()
    .prepare("SELECT at, type, detail FROM admin_events ORDER BY id DESC LIMIT ?")
    .all(limit)
    .map((r) => ({ at: Number(r.at), type: String(r.type), detail: r.detail == null ? null : String(r.detail) }));
}
