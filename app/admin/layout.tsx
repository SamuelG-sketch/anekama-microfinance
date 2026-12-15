import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { signOut } from "@/lib/actions";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(["admin"]);

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="logo">
          Anekama <span>Admin</span>
        </Link>
        <AdminNav />
        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
          <p style={{ fontSize: "0.85rem", color: "#b9d1c7", padding: "0 14px 8px" }}>
            {session.profile?.full_name || session.user.email}
          </p>
          <form action={signOut}>
            <button type="submit" style={{ width: "100%" }}>Sign out</button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
