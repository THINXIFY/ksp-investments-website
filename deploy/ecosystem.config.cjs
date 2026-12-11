/**
 * PM2 process definition for the KSP Investments website (Next.js production server).
 *
 * - Binds to 127.0.0.1 only; the public site is reached through nginx (see deploy/nginx/).
 * - Runs from the `current` symlink of the release layout (see deploy/deploy.sh).
 * - Exactly ONE instance: the OTP challenge store and the rate limiter are per-process. Running more instances (or
 *   several servers) requires a shared store such as Redis behind src/lib/rate-limit.ts and
 *   src/lib/documents-access/store.ts first.
 * - Secrets are NOT defined here. Next.js loads them from `.env.local`, which deploy.sh links from the persistent
 *   shared directory into every release.
 */
const BASE = process.env.KSP_BASE || "/var/www/ksp-investments";
const PORT = process.env.KSP_PORT || "3700";
const NAME = process.env.KSP_APP_NAME || "ksp-investments";

module.exports = {
  apps: [
    {
      name: NAME,
      cwd: `${BASE}/current`,
      script: "node_modules/next/dist/bin/next",
      args: `start -H 127.0.0.1 -p ${PORT}`,
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      min_uptime: "20s",
      max_restarts: 10,
      restart_delay: 3000,
      max_memory_restart: "700M",
      kill_timeout: 8000,
      env: {
        NODE_ENV: "production",
        PORT,
        HOSTNAME: "127.0.0.1",
      },
      time: true,
      merge_logs: true,
      out_file: `${BASE}/shared/logs/${NAME}-out.log`,
      error_file: `${BASE}/shared/logs/${NAME}-error.log`,
    },
  ],
};
