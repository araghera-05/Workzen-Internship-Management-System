import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Button, Modal } from "../ui";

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
 * Modal displaying full task metadata and description.
 */
function TaskDetailModal({ task, role, onClose, onEdit }) {
  if (!task) return null;

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title={task.title}
      description="Task details and assignment metadata"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {role === "Mentor" && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
            >
              Edit Task
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={PRIORITY_VARIANTS[task.priority] || "neutral"}>
            Priority: {task.priority || "—"}
          </Badge>
          <Badge variant={STATUS_VARIANTS[task.status] || "neutral"} dot>
            {task.status || "Pending"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Assigned To
            </p>
            <p className="mt-0.5 font-medium text-[var(--text-primary)]">
              {task.assigned_name || "Assigned Intern"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Due Date
            </p>
            <p className="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">
              {formatDisplayDate(task.end_date, undefined, "Not set")}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Start Date
            </p>
            <p className="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">
              {formatDisplayDate(task.start_date, undefined, "Not set")}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Created On
            </p>
            <p className="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">
              {formatDisplayDate(task.created_at, undefined, "—")}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Description
          </p>
          <p className="whitespace-pre-line rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 leading-relaxed text-[var(--text-secondary)]">
            {task.description || "No description provided."}
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default TaskDetailModal;
