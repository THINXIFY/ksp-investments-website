import { adminConfig, adminJson, checkCredentials, clearLoginFailures, createSession, loginBlockedFor, recordLoginFailure, sameOrigin, sessionCookie } from "@/lib/admin/auth";
import { logEvent } from "@/lib/admin/db";
import { clientIp } from "@/lib/client-ip";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return adminJson({ error: "forbidden" }, 403);
  if (!req.headers.get("content-type")?.includes("application/json")) return adminJson({ error: "bad_request" }, 415);
  if (!adminConfig()) return adminJson({ error: "not_configured" }, 503);

  let email = "";
  let password = "";
  try {
    const text = await req.text();
    if (text.length > 2000) return adminJson({ error: "bad_request" }, 413);
    const body = JSON.parse(text) as { email?: unknown; password?: unknown };
    if (typeof body.email !== "string" || typeof body.password !== "string") throw new Error("shape");
    email = body.email.trim().slice(0, 254);
    password = body.password.slice(0, 256);
  } catch {
    return adminJson({ error: "bad_request" }, 400);
  }

  const ip = clientIp(req);
  const wait = loginBlockedFor(ip, email);
  if (wait > 0) return adminJson({ error: "rate_limited", retryAfter: wait }, 429, { "Retry-After": String(wait) });

  if (!email || !password || !(await checkCredentials(email, password))) {
    recordLoginFailure(ip, email);
    logEvent("login_failed");
    return adminJson({ error: "invalid_credentials" }, 401);
  }

  clearLoginFailures(ip);
  const { token, maxAgeSec } = createSession();
  logEvent("login");
  const res = adminJson({ ok: true });
  res.cookies.set(sessionCookie(token, maxAgeSec));
  return res;
}
