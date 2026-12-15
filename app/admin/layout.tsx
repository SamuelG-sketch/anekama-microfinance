import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["admin"]);
  const userLabel = session.profile?.full_name || session.user.email || "Admin";

  return (
    <div className="admin-shell">
      <AdminNav userLabel={userLabel} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
