import { NextResponse, type NextRequest } from "next/server";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ADMIN_COOKIE, MAINTENANCE_RETRY_AFTER, isAdminPath, isMaintenanceExempt } from "@/lib/admin/constants";

/**
 * ADMIN-01.
 * 1. Admin pages: visitors without a session cookie are sent to the login page. This is only a fast first check;
 *    every admin page and API verifies the session itself on the server.
 * 2. Maintenance mode: in production nginx answers 503 before requests reach the app. This is the same rule inside
 *    the app (development, or a server whose nginx site file is not updated yet). In production it applies to
 *    requests that came through nginx (which always sets X-Real-IP); direct requests on 127.0.0.1, such as the
 *    deploy and rollback health checks, are let through so deployments keep working while the site is in maintenance.
 */
const flagPath = () =>
  path.resolve(process.env.MAINTENANCE_FLAG_PATH || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "maintenance", "enabled"));

/** Read on every maintenance response (not cached), so edits to public/maintenance.html show without a restart. */
function maintenancePage(): string {
  try {
    return readFileSync(/*turbopackIgnore: true*/ path.join(process.cwd(), "public", "maintenance.html"), "utf8");
  } catch {
    return "<html><head><title>503 Service Temporarily Unavailable</title></head><body><center><h1>503 Service Temporarily Unavailable</h1></center><hr><center>nginx</center></body></html>";
  }
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isAdminPath(pathname)) {
    const protectedPage = pathname === "/admin" || pathname.startsWith("/admin/dashboard");
    if (protectedPage && !req.cookies.has(ADMIN_COOKIE)) return NextResponse.redirect(new URL("/admin/login", req.url));
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  const throughProxy = process.env.NODE_ENV !== "production" || req.headers.has("x-real-ip");
  if (throughProxy && !isMaintenanceExempt(pathname) && existsSync(/*turbopackIgnore: true*/ flagPath())) {
    return new NextResponse(maintenancePage(), {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Retry-After": String(MAINTENANCE_RETRY_AFTER),
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'",
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  // Static build assets are always served (the admin pages need them during maintenance too).
  matcher: ["/((?!_next/static|_next/image|_next/webpack-hmr).*)"],
};
