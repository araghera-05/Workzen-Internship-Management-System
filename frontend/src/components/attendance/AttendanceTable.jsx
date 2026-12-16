import { FaCalendarCheck } from "react-icons/fa";
import { Button, Card, EmptyState } from "../ui";
import AttendanceRow from "./AttendanceRow";

/**
 * Responsive attendance history table with role-aware columns and empty states.
 */
function AttendanceTable({
  attendance,
  role,
  onDelete,
  onMarkNew = null,
}) {
  return (
    <Card
      title="Attendance History"
      description={
        role === "Mentor"
          ? "Daily intern attendance logs, check-in/out times, and statuses"
          : "Your recorded attendance entries and work timings"
      }
      padding="none"
    >
      {attendance.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<FaCalendarCheck size={20} />}
            title="No attendance records"
            description={
              role === "Mentor"
                ? "No attendance logs match your filters, or none have been recorded yet."
                : "Attendance records marked by your mentor will appear here."
            }
            action={
              role === "Mentor" && onMarkNew ? (
                <Button variant="primary" size="small" onClick={onMarkNew}>
                  Mark Attendance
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
                {role === "Mentor" && <th className="px-5 py-3.5">Intern</th>}
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Check In</th>
                <th className="px-5 py-3.5">Check Out</th>
                <th className="px-5 py-3.5">Logged Span</th>
                <th className="px-5 py-3.5">Status</th>
                {role === "Mentor" && (
                  <th className="px-5 py-3.5 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {attendance.map((record) => (
                <AttendanceRow
                  key={record.id}
                  record={record}
                  role={role}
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

export default AttendanceTable;
