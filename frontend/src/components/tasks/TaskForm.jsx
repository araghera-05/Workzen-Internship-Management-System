import { useEffect, useState } from "react";
import { getInterns } from "../../services/authService";
import { getTodayDateString, toDateInputValue } from "../../utils/dateUtils";
import { Button } from "../ui";

const buildInitialTask = (editingTask) => ({
  title: editingTask?.title || "",
  description: editingTask?.description || "",
  priority: editingTask?.priority || "",
  status: editingTask?.status || "",
  dueDate: toDateInputValue(editingTask?.end_date),
  assigned_to: editingTask?.assigned_to ? String(editingTask.assigned_to) : "",
});

/**
 * Mentor task creation and editing form.
 * Remount via key={editingTask?.id || "new"} when switching between create and edit modes.
 */
function TaskForm({ addTask, updateTask, editingTask, onCancel }) {
  const role = localStorage.getItem("role");
  const [interns, setInterns] = useState([]);
  const [task, setTask] = useState(() => buildInitialTask(editingTask));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (role !== "Mentor") return;
    let isCancelled = false;

    getInterns()
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setInterns(data);
        }
      })
      .catch(() => {
        // Handled silently; select falls back to empty list
      });

    return () => {
      isCancelled = true;
    };
  }, [role]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    const taskData = {
      title: task.title.trim(),
      description: task.description.trim(),
      priority: task.priority,
      status: task.status,
      start_date:
        toDateInputValue(editingTask?.start_date) || getTodayDateString(),
      end_date: task.dueDate,
      assigned_to: task.assigned_to,
    };

    try {
      if (editingTask) {
        await updateTask(editingTask.id, taskData);
      } else {
        await addTask(taskData);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="task-title"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Task Title
        </label>
        <input
          id="task-title"
          type="text"
          name="title"
          placeholder="e.g., Implement API pagination"
          value={task.title}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="task-due-date"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Due Date
          </label>
          <input
            id="task-due-date"
            type="date"
            name="dueDate"
            value={task.dueDate}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label
            htmlFor="task-priority"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            value={task.priority}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="task-status"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Status
          </label>
          <select
            id="task-status"
            name="status"
            value={task.status}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {role === "Mentor" && (
          <div>
            <label
              htmlFor="task-assignee"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Assign To Intern
            </label>
            <select
              id="task-assignee"
              name="assigned_to"
              value={task.assigned_to}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Intern</option>
              {interns.map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.full_name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="task-description"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Description
        </label>
        <textarea
          id="task-description"
          name="description"
          placeholder="Add acceptance criteria, references, or notes..."
          value={task.description}
          onChange={handleChange}
          className={inputClass}
          rows="4"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={submitting}>
          {editingTask ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
}

export default TaskForm;
