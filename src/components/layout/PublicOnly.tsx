"use client";

import { usePathname } from "next/navigation";

/** Renders the public site chrome (header, footer, intro, transitions, sounds) everywhere except the private admin area. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  return pathname === "/admin" || pathname.startsWith("/admin/") ? null : <>{children}</>;
}
