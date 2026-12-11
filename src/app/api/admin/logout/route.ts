import { adminJson, destroySession, sameOrigin, sessionCookie } from "@/lib/admin/auth";
import { logEvent } from "@/lib/admin/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return adminJson({ error: "forbidden" }, 403);
  await destroySession();
  logEvent("logout");
  const res = adminJson({ ok: true });
  res.cookies.set(sessionCookie("", 0));
  return res;
}
