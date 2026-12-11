#!/usr/bin/env node
// Consistent online backup of the admin database (VACUUM INTO), keeping the newest N copies (mode 600).
//   node --no-warnings scripts/backup-admin-db.mjs <database> <backup-folder> [keep=14]
// Installed as a daily cron job for the app user by deploy/server-setup.sh.
import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const [db, dir, keepArg] = process.argv.slice(2);
if (!db || !dir) { console.error("usage: backup-admin-db.mjs <database> <backup-folder> [keep]"); process.exit(1); }
if (!existsSync(db)) { console.log(`no database yet at ${db}; nothing to back up`); process.exit(0); }
const keep = Math.max(1, Number(keepArg) || 14);
mkdirSync(dir, { recursive: true, mode: 0o700 });
const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
const target = path.join(dir, `admin-${stamp}.db`);
const conn = new DatabaseSync(db);
conn.exec("PRAGMA busy_timeout=5000;");
conn.prepare("VACUUM INTO ?").run(target);
conn.close();
chmodSync(target, 0o600);
const old = readdirSync(dir).filter((f) => /^admin-.*\.db$/.test(f)).sort().reverse().slice(keep);
for (const f of old) rmSync(path.join(dir, f));
console.log(`backup written: ${target} (kept ${keep})`);
