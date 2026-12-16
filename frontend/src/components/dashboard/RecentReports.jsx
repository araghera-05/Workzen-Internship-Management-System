import { Link } from "react-router-dom";
import { FaArrowRight, FaFileAlt } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Card, EmptyState } from "../ui";

/**
 * Displays up to 5 recent weekly reports returned by GET /api/reports.
 */
function RecentReports({ reports = [], role = "Intern" }) {
  const recentReports = reports.slice(0, 5);

  const emptyDescription =
    role === "Mentor"
      ? "Intern weekly progress reports will appear here after submission."
      : "Weekly progress reports will appear here after submission.";

  return (
    <Card
      title="Recent Weekly Reports"
      description={
        role === "Mentor"
          ? "Submitted weekly progress summaries"
          : "Your latest weekly report submissions"
      }
      headerAction={
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>View all</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {recentReports.length === 0 ? (
        <EmptyState
          icon={<FaFileAlt size={18} />}
          title="No reports listed"
          description={emptyDescription}
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recentReports.map((report) => (
            <li
              key={report.id}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {report.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {role === "Mentor" && report.intern_name
                    ? `${report.intern_name} • `
                    : ""}
                  {report.submission_date
                    ? `Submitted ${formatDisplayDate(report.submission_date)}`
                    : "Submitted"}
                </p>
              </div>

              {report.week && (
                <Badge variant="violet" className="w-fit shrink-0">
                  {report.week}
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentReports;
