/** Shared by the proxy (no Node-only imports here) and the admin server code. */

/** `__Host-` binds the cookie to this exact origin over HTTPS (no Domain, Path=/, Secure). Plain name in development. */
export const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-ksp_admin" : "ksp_admin";

/** Seconds a browser should wait before retrying while maintenance mode is on (also set by nginx). */
export const MAINTENANCE_RETRY_AFTER = 900;

/** Static files the admin pages need (logo, icons, manifest): served even during maintenance (also in nginx). */
export const isMaintenanceExempt = (pathname: string) =>
  pathname.startsWith("/brand/") || ["/favicon.ico", "/icon.png", "/apple-icon.png", "/manifest.webmanifest"].includes(pathname);

export const isAdminPath = (pathname: string) =>
  pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/");
