import { Link } from "react-router-dom";
import { FaArrowRight, FaTasks } from "react-icons/fa";
import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Card, EmptyState } from "../ui";

const STATUS_VARIANTS = {
  Completed: "success",
  "In Progress": "info",
  Pending: "warning",
};

const PRIORITY_VARIANTS = {
  High: "danger",
  Medium: "warning",
  Low: "neutral",
};

/**
 * Displays up to 5 recent tasks from the tasks API.
 */
function RecentTasks({ tasks = [], role = "Intern" }) {
  const recentTasks = tasks.slice(0, 5);

  return (
    <Card
      title="Recent Tasks"
      description={
        role === "Mentor"
          ? "Latest tasks assigned across interns"
          : "Your most recently assigned tasks"
      }
      headerAction={
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>View all</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {recentTasks.length === 0 ? (
        <EmptyState
          icon={<FaTasks size={18} />}
          title="No tasks yet"
          description="Assigned tasks will appear here once created."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recentTasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {task.title}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                  {role === "Mentor" && task.assigned_name && (
                    <span>Assigned to {task.assigned_name}</span>
                  )}
                  {task.end_date && (
                    <span>
                      Due {formatDisplayDate(task.end_date)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {task.priority && (
                  <Badge
                    variant={PRIORITY_VARIANTS[task.priority] || "neutral"}
                  >
                    {task.priority}
                  </Badge>
                )}
                <Badge
                  variant={STATUS_VARIANTS[task.status] || "neutral"}
                  dot
                >
                  {task.status || "Pending"}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentTasks;
