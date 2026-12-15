import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { loanTypes, statuses } from "@/lib/data";
import { formatUgx, statusLabel } from "@/lib/format";
import type { LoanApplication, Profile } from "@/lib/types";

export default async function AdminOverviewPage() {
  const session = await requireRole(["admin"]);
  const [{ data: applicationsData }, { data: profilesData }] = await Promise.all([
    session.supabase.from("loan_applications").select("*").order("created_at", { ascending: false }),
    session.supabase.from("profiles").select("*").order("created_at", { ascending: false }),
  ]);

  const applications = (applicationsData ?? []) as LoanApplication[];
  const profiles = (profilesData ?? []) as Profile[];

  const statusCounts = Object.fromEntries(
    statuses.map((s) => [s.value, applications.filter((app) => app.status === s.value).length]),
  );

  const typeCounts = Object.fromEntries(
    loanTypes.map((t) => [t.value, applications.filter((app) => app.loan_type === t.value).length]),
  );

  const customerCount = profiles.filter((p) => p.role === "customer").length;
  const staffCount = profiles.filter((p) => p.role === "staff").length;
  const pendingVolume = applications
    .filter((app) => app.status === "submitted" || app.status === "in_review")
    .reduce((sum, app) => sum + Number(app.amount), 0);

  const recent = applications.slice(0, 8);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Pipeline Overview</h1>
          <p className="lede">Live summary across applications, loan products, and registered accounts.</p>
        </div>
        <Link href="/admin/applications" className="btn btn-green">Open review queue</Link>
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
          <span>Customers</span>
          <strong>{customerCount}</strong>
        </div>
        <div className="stat-card">
          <span>Staff</span>
          <strong>{staffCount}</strong>
        </div>
        <div className="stat-card">
          <span>By loan type</span>
          <strong style={{ fontSize: "1.05rem", lineHeight: 1.5 }}>
            {loanTypes.map((t) => `${t.label.replace(" loan", "")}: ${typeCounts[t.value] ?? 0}`).join(" · ")}
          </strong>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ color: "var(--green)" }}>Recent applications</h2>
        <Link href="/admin/applications" style={{ color: "var(--green)", fontWeight: 600 }}>Manage all</Link>
      </div>

      {recent.length === 0 ? (
        <p className="lede">No applications submitted yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Queue</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.full_name}</strong>
                    <div>{row.email}</div>
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{row.loan_type}</td>
                  <td>{formatUgx(Number(row.amount))}</td>
                  <td>
                    <span className={`status ${row.status}`}>{statusLabel(row.status)}</span>
                  </td>
                  <td>
                    <Link href="/admin/applications" style={{ color: "var(--green)", fontWeight: 600 }}>
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
