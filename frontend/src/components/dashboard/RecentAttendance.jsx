import { Link } from "react-router-dom";
import { FaArrowRight, FaCalendarCheck } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Card, EmptyState } from "../ui";

const ATTENDANCE_VARIANTS = {
  Present: "success",
  "Half Day": "warning",
  Leave: "info",
  Absent: "danger",
};

/**
 * Displays up to 5 recent attendance records returned by GET /api/attendance.
 */
function RecentAttendance({ attendance = [], role = "Intern" }) {
  const recentRecords = attendance.slice(0, 5);

  return (
    <Card
      title="Recent Attendance"
      description={
        role === "Mentor"
          ? "Latest attendance logs across interns"
          : "Your most recent attendance records"
      }
      headerAction={
        <Link
          to="/attendance"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>View all</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {recentRecords.length === 0 ? (
        <EmptyState
          icon={<FaCalendarCheck size={18} />}
          title="No attendance logs"
          description="Attendance entries will appear here once recorded."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recentRecords.map((record) => (
            <li
              key={record.id}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {role === "Mentor" && record.full_name
                    ? record.full_name
                    : formatDisplayDate(record.attendance_date, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                </p>
                <p className="mt-0.5 text-xs tabular-nums text-[var(--text-muted)]">
                  {role === "Mentor"
                    ? `${formatDisplayDate(record.attendance_date)} • `
                    : ""}
                  {record.check_in || "--:--"} – {record.check_out || "--:--"}
                </p>
              </div>

              <Badge
                variant={ATTENDANCE_VARIANTS[record.status] || "neutral"}
                dot
                className="w-fit shrink-0"
              >
                {record.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentAttendance;
