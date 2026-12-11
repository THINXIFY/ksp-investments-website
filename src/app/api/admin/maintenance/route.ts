import { adminJson, requireAdmin } from "@/lib/admin/auth";
import { logEvent } from "@/lib/admin/db";
import { getMaintenance, setMaintenance } from "@/lib/admin/maintenance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return adminJson(getMaintenance());
}

/** Body: { enabled: boolean, confirm: true }. The explicit confirm flag mirrors the confirmation dialog in the UI. */
export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  let body: { enabled?: unknown; confirm?: unknown };
  try {
    body = JSON.parse((await req.text()).slice(0, 500));
  } catch {
    return adminJson({ error: "bad_request" }, 400);
  }
  if (typeof body.enabled !== "boolean" || body.confirm !== true) return adminJson({ error: "bad_request" }, 400);
  try {
    const state = setMaintenance(body.enabled);
    logEvent(body.enabled ? "maintenance_on" : "maintenance_off");
    return adminJson(state);
  } catch (e) {
    console.error("[admin] maintenance switch failed", e);
    return adminJson({ error: "write_failed" }, 500);
  }
}
