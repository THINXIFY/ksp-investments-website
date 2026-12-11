import type { Metadata } from "next";

/** Private admin area (ADMIN-01): never indexed, not linked from the public site, not in the sitemap. */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | KSP Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-brand-carbon font-brand text-brand-porcelain antialiased">{children}</div>;
}
