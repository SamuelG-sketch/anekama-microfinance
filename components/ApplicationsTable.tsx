import { DeleteApplicationForm, StatusForm } from "@/components/Forms";
import { formatUgx, statusLabel } from "@/lib/format";
import type { LoanApplication } from "@/lib/types";

export function ApplicationsTable({
  rows,
  canUpdate = false,
  canDelete = false,
}: {
  rows: LoanApplication[];
  canUpdate?: boolean;
  canDelete?: boolean;
}) {
  if (rows.length === 0) return <p className="lede">No applications yet.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Term</th>
            <th>Purpose</th>
            <th>Status</th>
            {canDelete ? <th>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <strong>{row.full_name}</strong>
                <div>{row.email}</div>
                <div>{row.phone}</div>
              </td>
              <td style={{ textTransform: "capitalize" }}>{row.loan_type}</td>
              <td>{formatUgx(Number(row.amount))}</td>
              <td>{row.term_months} months</td>
              <td>{row.purpose}</td>
              <td>
                {canUpdate ? <StatusForm id={row.id} status={row.status} /> : <span className={`status ${row.status}`}>{statusLabel(row.status)}</span>}
              </td>
              {canDelete ? (
                <td>
                  <DeleteApplicationForm id={row.id} />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
