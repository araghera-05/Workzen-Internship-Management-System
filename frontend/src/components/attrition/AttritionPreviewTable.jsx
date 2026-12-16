import { Badge, Card } from "../ui";

/**
 * Displays sanitized non-PII analytical preview rows (first 20 rows).
 * Omits raw_record and personal identifiers.
 */
function AttritionPreviewTable({ previewRows = [], columnMapping = {} }) {
  if (previewRows.length === 0) return null;

  const showJobRole = Boolean(columnMapping.job_role);
  const showAge = Boolean(columnMapping.age);
  const showExp = Boolean(columnMapping.years_at_company);
  const showSat = Boolean(columnMapping.job_satisfaction);
  const showWlb = Boolean(columnMapping.work_life_balance);

  return (
    <Card
      title="Dataset Analytical Preview"
      description="First 20 sanitized rows (personal identifiers and raw payloads are excluded)"
      padding="none"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <tr>
              <th className="px-5 py-3">Row</th>
              <th className="px-5 py-3">Department</th>
              {showJobRole && <th className="px-5 py-3">Job Role</th>}
              <th className="px-5 py-3">Attrition</th>
              {showAge && <th className="px-5 py-3">Age</th>}
              {showExp && <th className="px-5 py-3">Years</th>}
              {showSat && <th className="px-5 py-3">Satisfaction</th>}
              {showWlb && <th className="px-5 py-3">Work-Life</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {previewRows.map((row) => (
              <tr
                key={row.row_number}
                className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors"
              >
                <td className="px-5 py-3 tabular-nums text-[var(--text-muted)]">
                  #{row.row_number}
                </td>
                <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                  {row.department}
                </td>
                {showJobRole && (
                  <td className="px-5 py-3 text-[var(--text-secondary)]">
                    {row.job_role || "—"}
                  </td>
                )}
                <td className="px-5 py-3">
                  <Badge
                    variant={row.attrition === "Yes" ? "danger" : "success"}
                    dot
                  >
                    {row.attrition}
                  </Badge>
                </td>
                {showAge && (
                  <td className="px-5 py-3 tabular-nums text-[var(--text-secondary)]">
                    {row.age ?? "—"}
                  </td>
                )}
                {showExp && (
                  <td className="px-5 py-3 tabular-nums text-[var(--text-secondary)]">
                    {row.years_at_company ?? "—"}
                  </td>
                )}
                {showSat && (
                  <td className="px-5 py-3 tabular-nums text-[var(--text-secondary)]">
                    {row.job_satisfaction ?? "—"}
                  </td>
                )}
                {showWlb && (
                  <td className="px-5 py-3 tabular-nums text-[var(--text-secondary)]">
                    {row.work_life_balance ?? "—"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default AttritionPreviewTable;
