import { FaTrash } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Button } from "../ui";

const STATUS_VARIANTS = {
  Present: "success",
  Absent: "danger",
  "Half Day": "warning",
  Leave: "info",
};

const formatTime = (timeStr) => {
  if (!timeStr) return "—";
  return timeStr.slice(0, 5);
};

const computeDuration = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return "—";

  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  if (
    Number.isNaN(inH) ||
    Number.isNaN(inM) ||
    Number.isNaN(outH) ||
    Number.isNaN(outM)
  ) {
    return "—";
  }

  const diffMinutes = outH * 60 + outM - (inH * 60 + inM);
  if (diffMinutes < 0) return "—";

  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;
  return `${hours}h ${mins}m`;
};

/**
 * Single row in the Workzen AttendanceTable.
 */
function AttendanceRow({ record, role, onDelete }) {
  return (
    <tr className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors">
      {role === "Mentor" && (
        <td className="px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-semibold text-[var(--brand-primary)]">
              {record.full_name?.charAt(0)?.toUpperCase() || "I"}
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {record.full_name || "—"}
            </span>
          </div>
        </td>
      )}

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-primary)]">
        {formatDisplayDate(record.attendance_date, undefined, "—")}
      </td>

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
        {formatTime(record.check_in)}
      </td>

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
        {formatTime(record.check_out)}
      </td>

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
        {computeDuration(record.check_in, record.check_out)}
      </td>

      <td className="px-5 py-3.5">
        <Badge
          variant={STATUS_VARIANTS[record.status] || "neutral"}
          dot
        >
          {record.status}
        </Badge>
      </td>

      {role === "Mentor" && (
        <td className="px-5 py-3.5 text-right">
          <Button
            variant="danger"
            size="small"
            onClick={() => onDelete(record)}
            aria-label={`Delete attendance record for ${
              record.full_name || "intern"
            }`}
            title="Delete record"
          >
            <FaTrash size={12} />
          </Button>
        </td>
      )}
    </tr>
  );
}

export default AttendanceRow;
