import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Button } from "../ui";

const PRIORITY_VARIANTS = {
  High: "danger",
  Medium: "warning",
  Low: "success",
};

const STATUS_VARIANTS = {
  Completed: "success",
  "In Progress": "info",
  Pending: "warning",
};

/**
 * Single row in the Workzen TaskTable.
 */
function TaskRow({ task, role, onView, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors">
      <td className="px-5 py-3.5">
        <button
          type="button"
          onClick={() => onView(task)}
          className="text-left font-medium text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors cursor-pointer"
        >
          {task.title}
        </button>
        {task.description && (
          <p className="mt-0.5 max-w-xs truncate text-xs text-[var(--text-muted)]">
            {task.description}
          </p>
        )}
      </td>

      <td className="px-5 py-3.5">
        <Badge variant={PRIORITY_VARIANTS[task.priority] || "neutral"}>
          {task.priority || "—"}
        </Badge>
      </td>

      <td className="px-5 py-3.5">
        <Badge variant={STATUS_VARIANTS[task.status] || "neutral"} dot>
          {task.status || "Pending"}
        </Badge>
      </td>

      <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
        {formatDisplayDate(task.end_date, undefined, "—")}
      </td>

      {role === "Mentor" && (
        <td className="px-5 py-3.5">
          {task.assigned_name ? (
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[11px] font-semibold text-[var(--brand-primary)]">
                {task.assigned_name.charAt(0).toUpperCase()}
              </span>
              <span className="text-[var(--text-primary)]">
                {task.assigned_name}
              </span>
            </div>
          ) : (
            <span className="text-[var(--text-muted)]">—</span>
          )}
        </td>
      )}

      <td className="px-5 py-3.5 text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="small"
            onClick={() => onView(task)}
            aria-label={`View ${task.title}`}
            title="View details"
          >
            <FaEye size={13} />
            <span className="hidden sm:inline">View</span>
          </Button>

          {role === "Mentor" && (
            <>
              <Button
                variant="outline"
                size="small"
                onClick={() => onEdit(task)}
                aria-label={`Edit ${task.title}`}
                title="Edit task"
              >
                <FaEdit size={12} />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button
                variant="danger"
                size="small"
                onClick={() => onDelete(task)}
                aria-label={`Delete ${task.title}`}
                title="Delete task"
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

export default TaskRow;
