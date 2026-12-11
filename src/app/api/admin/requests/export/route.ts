import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { logEvent } from "@/lib/admin/db";
import { exportRows, maltaDate, parseFilters, toCsv } from "@/lib/admin/doc-requests";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** CSV of all records (?scope=all) or of the current filters. */
export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const params = new URL(req.url).searchParams;
  const all = params.get("scope") === "all";
  const rows = exportRows(parseFilters(all ? new URLSearchParams() : params));
  logEvent("export", `${rows.length} ${all ? "(all)" : "(filtered)"}`);
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ksp-document-requests-${all ? "all" : "filtered"}-${maltaDate(Date.now())}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
