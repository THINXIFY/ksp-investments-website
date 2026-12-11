import { adminJson, requireAdmin } from "@/lib/admin/auth";
import { parseFilters, queryRequests, requestStats } from "@/lib/admin/doc-requests";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const filters = parseFilters(new URL(req.url).searchParams);
  return adminJson({ ...queryRequests(filters), stats: requestStats() });
}
