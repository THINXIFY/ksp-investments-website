import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfig, getAdminSession } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin/dashboard");
  return <LoginForm configured={adminConfig() !== null} />;
}
