import { FaTasks } from "react-icons/fa";
import { Button, Card, EmptyState } from "../ui";
import TaskRow from "./TaskRow";

/**
 * Responsive task list table supporting Mentor management actions and Intern view-only access.
 */
function TaskTable({
  tasks,
  role,
  onView,
  onEdit,
  onDelete,
  onCreateNew = null,
}) {
  return (
    <Card
      title="Task List"
      description={
        role === "Mentor"
          ? "Manage, inspect, and update intern task assignments"
          : "View tasks assigned to you and inspect full instructions"
      }
      padding="none"
    >
      {tasks.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<FaTasks size={20} />}
            title="No tasks found"
            description={
              role === "Mentor"
                ? "No tasks match your current filters, or none have been created yet."
                : "Tasks assigned to you by your mentor will appear here."
            }
            action={
              role === "Mentor" && onCreateNew ? (
                <Button variant="primary" size="small" onClick={onCreateNew}>
                  Create Task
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
                <th className="px-5 py-3.5">Task</th>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Due Date</th>
                {role === "Mentor" && <th className="px-5 py-3.5">Assignee</th>}
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  role={role}
                  onView={onView}
                  onEdit={onEdit}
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

export default TaskTable;
