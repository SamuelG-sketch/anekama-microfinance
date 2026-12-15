import { ApplicationsTable } from "@/components/ApplicationsTable";
import { requireRole } from "@/lib/auth";
import type { LoanApplication } from "@/lib/types";

export default async function AdminApplicationsPage() {
  const session = await requireRole(["admin"]);
  const { data: applications } = await session.supabase
    .from("loan_applications")
    .select("*")
    .order("created_at", { ascending: false });

  const rows = (applications ?? []) as LoanApplication[];

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 4 }}>Loan Applications</h1>
      <p className="lede" style={{ marginBottom: 24 }}>Review all customer submissions and update application statuses.</p>
      <ApplicationsTable rows={rows} canUpdate canDelete />
    </>
  );
}
