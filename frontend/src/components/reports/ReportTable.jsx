import { FaFileAlt } from "react-icons/fa";
import { Button, Card, EmptyState } from "../ui";
import ReportRow from "./ReportRow";

/**
 * Responsive weekly reports history table.
 */
function ReportTable({
  reports,
  role,
  onView,
  onEdit,
  onDelete,
  onCreateNew = null,
}) {
  return (
    <Card
      title="Report History"
      description={
        role === "Intern"
          ? "Submitted weekly progress summaries and upcoming plans"
          : "Weekly progress reports submitted by interns"
      }
      padding="none"
    >
      {reports.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<FaFileAlt size={20} />}
            title="No reports found"
            description={
              role === "Intern"
                ? "Submit your first weekly internship report or clear active filters."
                : "No intern weekly reports match your active filters."
            }
            action={
              role === "Intern" && onCreateNew ? (
                <Button variant="primary" size="small" onClick={onCreateNew}>
                  Submit Report
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                {role === "Mentor" && (
                  <th className="px-5 py-3.5">Intern</th>
                )}
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Week</th>
                <th className="px-5 py-3.5">Completed Tasks</th>
                <th className="px-5 py-3.5">Next Week Plans</th>
                <th className="px-5 py-3.5">Submitted On</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {reports.map((report) => (
                <ReportRow
                  key={report.id}
                  report={report}
                  role={role}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export default ReportTable;
