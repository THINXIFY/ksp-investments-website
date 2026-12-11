import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Maintenance mode is a flag file. nginx checks for it on every public request and answers 503 itself (see
 * deploy/nginx/ksp-investments.https.conf), so no root or sudo rights are needed: the app only creates or removes
 * a file in a folder it owns. On the server MAINTENANCE_FLAG_PATH is /var/www/ksp-investments/maintenance/enabled,
 * outside the releases (survives deployments, rollbacks and restarts).
 */
export function maintenanceFlagPath(): string {
  return path.resolve(
    process.env.MAINTENANCE_FLAG_PATH || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "maintenance", "enabled"),
  );
}

export interface MaintenanceState {
  enabled: boolean;
  since: number | null;
}

export function getMaintenance(): MaintenanceState {
  const file = maintenanceFlagPath();
  if (!existsSync(/*turbopackIgnore: true*/ file)) return { enabled: false, since: null };
  try {
    const data = JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as { since?: number };
    return { enabled: true, since: typeof data.since === "number" ? data.since : null };
  } catch {
    return { enabled: true, since: null };
  }
}

export function setMaintenance(enabled: boolean): MaintenanceState {
  const file = maintenanceFlagPath();
  if (!enabled) {
    rmSync(/*turbopackIgnore: true*/ file, { force: true });
    return { enabled: false, since: null };
  }
  const since = Date.now();
  mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true, mode: 0o755 });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(/*turbopackIgnore: true*/ tmp, JSON.stringify({ since }), { mode: 0o644 });
  renameSync(/*turbopackIgnore: true*/ tmp, /*turbopackIgnore: true*/ file);
  return { enabled: true, since };
}
