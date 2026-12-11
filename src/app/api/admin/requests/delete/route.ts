import { adminJson, requireAdmin } from "@/lib/admin/auth";
import { logEvent } from "@/lib/admin/db";
import { deleteRequests } from "@/lib/admin/doc-requests";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Body: { ids: number[], confirm: true } (at most 1000 per call). */
export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  let body: { ids?: unknown; confirm?: unknown };
  try {
    body = JSON.parse((await req.text()).slice(0, 20_000));
  } catch {
    return adminJson({ error: "bad_request" }, 400);
  }
  if (!Array.isArray(body.ids) || body.confirm !== true) return adminJson({ error: "bad_request" }, 400);
  const deleted = deleteRequests(body.ids.map(Number));
  logEvent("records_deleted", String(deleted));
  return adminJson({ deleted });
}
