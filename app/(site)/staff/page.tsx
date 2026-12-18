import type { Metadata } from "next";
import { ApplicationsTable } from "@/components/ApplicationsTable";
import { PageHero } from "@/components/PageHero";
import { signOut } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { loanTypes, statuses } from "@/lib/data";
import { formatUgx } from "@/lib/format";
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
  const statusCounts = Object.fromEntries(
    statuses.map((item) => [item.value, rows.filter((row) => row.status === item.value).length]),
  );
  const typeCounts = Object.fromEntries(
    loanTypes.map((item) => [item.value, rows.filter((row) => row.loan_type === item.value).length]),
  );
  const pendingVolume = rows
    .filter((row) => row.status === "submitted" || row.status === "in_review")
    .reduce((sum, row) => sum + Number(row.amount), 0);

  return (
    <>
      <PageHero title="Staff Review Queue" text="Review incoming loan applications and update their status" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div style={{ marginBottom: 32 }}>
              <h1 className="page-title" style={{ marginBottom: 4 }}>Pipeline Overview</h1>
              <p className="lede">Live summary of loan applications and their current status.</p>
            </div>

            <div className="stat-grid">
              {statuses.map((item) => (
                <div className="stat-card" key={item.value}>
                  <span>{item.label}</span>
                  <strong>{statusCounts[item.value] ?? 0}</strong>
                </div>
              ))}
              <div className="stat-card">
                <span>Active pipeline amount</span>
                <strong>{formatUgx(pendingVolume)}</strong>
              </div>
              <div className="stat-card">
                <span>By loan type</span>
                <strong style={{ fontSize: "1.05rem", lineHeight: 1.5 }}>
                  {loanTypes.map((item) => `${item.label.replace(" loan", "")}: ${typeCounts[item.value] ?? 0}`).join(" · ")}
                </strong>
              </div>
            </div>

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
