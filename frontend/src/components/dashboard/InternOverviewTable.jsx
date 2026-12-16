import { Link } from "react-router-dom";
import { FaArrowRight, FaStar, FaUsers } from "react-icons/fa";
import { Badge, Card, EmptyState } from "../ui";

/**
 * Mentor-only table aggregating each intern's real tasks, attendance,
 * and feedback metrics from existing API endpoints.
 */
function InternOverviewTable({
  interns = [],
  tasks = [],
  attendance = [],
  feedbacks = [],
}) {
  const rows = interns.map((intern) => {
    const internTasks = tasks.filter(
      (t) => Number(t.assigned_to) === Number(intern.id)
    );
    const completed = internTasks.filter(
      (t) => t.status === "Completed"
    ).length;
    const completionPct =
      internTasks.length > 0
        ? Math.round((completed / internTasks.length) * 100)
        : null;

    const internAttendance = attendance.filter(
      (a) => Number(a.user_id) === Number(intern.id)
    );
    const presentCount = internAttendance.filter(
      (a) => a.status === "Present"
    ).length;
    const attendancePct =
      internAttendance.length > 0
        ? Math.round((presentCount / internAttendance.length) * 100)
        : null;

    const internFeedbacks = feedbacks.filter(
      (f) => Number(f.intern_id) === Number(intern.id) && Number(f.rating) > 0
    );
    const avgRating =
      internFeedbacks.length > 0
        ? (
            internFeedbacks.reduce((sum, f) => sum + Number(f.rating), 0) /
            internFeedbacks.length
          ).toFixed(1)
        : null;

    return {
      id: intern.id,
      fullName: intern.full_name,
      totalTasks: internTasks.length,
      completedTasks: completed,
      completionPct,
      attendanceCount: internAttendance.length,
      attendancePct,
      avgRating,
    };
  });

  return (
    <Card
      title="Intern Overview"
      description="Task completion, attendance rate, and feedback ratings per intern"
      padding="none"
      headerAction={
        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>Inspect Progress</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {rows.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<FaUsers size={20} />}
            title="No registered interns"
            description="Intern profiles will appear here once interns register."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-6 py-3.5">Intern</th>
                <th className="px-6 py-3.5">Tasks</th>
                <th className="px-6 py-3.5">Completion</th>
                <th className="px-6 py-3.5">Attendance</th>
                <th className="px-6 py-3.5">Avg Rating</th>
                <th className="px-6 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-semibold text-[var(--brand-primary)]">
                        {row.fullName?.charAt(0)?.toUpperCase() || "I"}
                      </div>
                      <span className="font-medium text-[var(--text-primary)]">
                        {row.fullName}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-3.5 tabular-nums text-[var(--text-secondary)]">
                    {row.completedTasks}/{row.totalTasks}
                  </td>

                  <td className="px-6 py-3.5">
                    {row.completionPct !== null ? (
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                          <div
                            className="h-full rounded-full bg-[var(--brand-primary)]"
                            style={{ width: `${row.completionPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                          {row.completionPct}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">
                        No tasks
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-3.5">
                    {row.attendancePct !== null ? (
                      <Badge
                        variant={
                          row.attendancePct >= 75 ? "success" : "warning"
                        }
                      >
                        <span className="tabular-nums">
                          {row.attendancePct}%
                        </span>
                      </Badge>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">
                        No records
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-3.5">
                    {row.avgRating ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        <FaStar className="text-amber-500" size={12} />
                        {row.avgRating}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">—</span>
                    )}
                  </td>

                  <td className="px-6 py-3.5 text-right">
                    <Link
                      to="/progress"
                      className="text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-hover)] hover:underline"
                    >
                      Progress →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export default InternOverviewTable;
