import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Button } from "../ui";

const extractSections = (description = "") => {
  const parts = description.split("Next Week Plans:");
  const completed =
    parts[0]?.replace("Completed Tasks:", "")?.trim() || "—";
  const nextPlans = parts[1]?.trim() || "—";
  return { completed, nextPlans };
};

/**
 * Single row in the Workzen ReportTable.
 */
function ReportRow({ report, role, onView, onEdit, onDelete }) {
  const { completed, nextPlans } = extractSections(report.description || "");

  return (
    <tr className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors">
      {role === "Mentor" && (
        <td className="px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-semibold text-[var(--brand-primary)]">
              {report.intern_name?.charAt(0)?.toUpperCase() || "I"}
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {report.intern_name || "Intern"}
            </span>
          </div>
        </td>
      )}

      <td className="px-5 py-3.5">
        <button
          type="button"
          onClick={() => onView(report)}
          className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors cursor-pointer"
        >
          {report.title}
        </button>
      </td>

      <td className="px-5 py-3.5">
        <Badge variant="violet">{report.week}</Badge>
      </td>

      <td className="px-5 py-3.5 max-w-xs truncate text-[var(--text-secondary)]">
        {completed}
      </td>

      <td className="px-5 py-3.5 max-w-xs truncate text-[var(--text-secondary)]">
        {nextPlans}
      </td>

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
        {formatDisplayDate(report.submission_date, undefined, "—")}
      </td>

      <td className="px-5 py-3.5">
        <Badge variant="success" dot>
          Submitted
        </Badge>
      </td>

      <td className="px-5 py-3.5 text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="small"
            onClick={() => onView(report)}
            aria-label={`View ${report.title}`}
            title="View full report"
          >
            <FaEye size={13} />
            <span className="hidden sm:inline">View</span>
          </Button>

          {role === "Intern" && (
            <>
              <Button
                variant="outline"
                size="small"
                onClick={() => onEdit(report)}
                aria-label={`Edit ${report.title}`}
                title="Edit report"
              >
                <FaEdit size={12} />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button
                variant="danger"
                size="small"
                onClick={() => onDelete(report)}
                aria-label={`Delete ${report.title}`}
                title="Delete report"
              >
                <FaTrash size={12} />
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

export default ReportRow;
