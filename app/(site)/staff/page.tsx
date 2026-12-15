import type { Metadata } from "next";
import { ApplicationsTable } from "@/components/ApplicationsTable";
import { PageHero } from "@/components/PageHero";
import { signOut } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import type { LoanApplication } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff Review Queue",
  robots: { index: false, follow: false },
};

export default async function StaffPage() {
  const session = await requireRole(["staff", "admin"]);
  const { data: applications } = await session.supabase
    .from("loan_applications")
    .select("*")
    .order("created_at", { ascending: false });

  const rows = (applications ?? []) as LoanApplication[];

  return (
    <>
      <PageHero title="Staff Review Queue" text="Review incoming loan applications and update their status" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 28 }}>
              <div>
                <h2 className="page-title" style={{ marginBottom: 4 }}>All applications ({rows.length})</h2>
                <p className="lede">Signed in as {session.profile?.full_name || session.user.email}</p>
              </div>
              <form action={signOut}>
                <button type="submit" className="btn btn-line">Sign out</button>
              </form>
            </div>
            <ApplicationsTable rows={rows} canUpdate />
          </div>
        </section>
      </main>
    </>
  );
}
