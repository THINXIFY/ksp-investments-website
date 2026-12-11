import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin/auth";
import { recentEvents } from "@/lib/admin/db";
import { getMaintenance } from "@/lib/admin/maintenance";
import { requestStats } from "@/lib/admin/doc-requests";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  return <AdminDashboard initialStats={requestStats()} initialMaintenance={getMaintenance()} initialEvents={recentEvents(8)} />;
}
