import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { Badge, Card } from "../ui";

/**
 * Role-aware performance & progress summary card using verified API metrics.
 */
function PerformanceSummary({
  role = "Intern",
  totalTasks = 0,
  completedTasks = 0,
  attendancePercentage = null,
  reportsSubmitted = 0,
  internshipStatus = null,
  totalInterns = null,
}) {
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const hasAttendance =
    typeof attendancePercentage === "number" &&
    !Number.isNaN(attendancePercentage);

  // Only calculate a composite grade when real attendance data is available
  let grade = null;
  let gradeVariant = "neutral";
  if (hasAttendance && totalTasks > 0) {
    if (completionRate >= 80 && attendancePercentage >= 90) {
      grade = "A";
      gradeVariant = "success";
    } else if (completionRate >= 60 && attendancePercentage >= 75) {
      grade = "B";
      gradeVariant = "warning";
    } else {
      grade = "C";
      gradeVariant = "danger";
    }
  }

  return (
    <Card
      title={role === "Mentor" ? "Program Performance" : "Internship Progress"}
      description={
        role === "Mentor"
          ? "Overall completion and attendance indicators across interns"
          : "Your current completion, attendance, and milestone status"
      }
      headerAction={
        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>View Progress</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {/* Completion progress bar */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-[var(--text-secondary)]">
            Task Completion Rate
          </span>
          <div className="flex items-center gap-2">
            {internshipStatus && (
              <Badge
                variant={
                  internshipStatus === "On Track" ? "success" : "warning"
                }
                dot
              >
                {internshipStatus}
              </Badge>
            )}
            <span className="font-semibold tabular-nums text-[var(--text-primary)]">
              {completionRate}%
            </span>
          </div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Task Completion
          </p>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--brand-primary)]">
            {completionRate}%
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {role === "Mentor" ? "Avg Attendance" : "Attendance"}
          </p>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--status-success)]">
            {hasAttendance ? `${attendancePercentage}%` : "N/A"}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Reports Logged
          </p>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--status-violet)]">
            {reportsSubmitted}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {role === "Mentor" ? "Active Interns" : "Standing"}
          </p>
          <div className="mt-1.5">
            {role === "Mentor" ? (
              <p className="text-xl font-bold tabular-nums text-[var(--text-primary)]">
                {totalInterns ?? 0}
              </p>
            ) : grade ? (
              <Badge variant={gradeVariant} size="medium">
                Grade {grade}
              </Badge>
            ) : (
              <Badge variant="neutral" size="medium">
                Pending Data
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default PerformanceSummary;
