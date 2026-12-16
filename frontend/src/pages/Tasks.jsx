import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { parseCalendarDate } from "../utils/dateUtils";
import {
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaPlus,
  FaSpinner,
  FaSyncAlt,
  FaTasks,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  PageHeader,
  StatCard,
} from "../components/ui";
import TaskForm from "../components/tasks/TaskForm";
import TaskTable from "../components/tasks/TaskTable";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskDetailModal from "../components/tasks/TaskDetailModal";
import {
  addTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../services/authService";

const PRIORITY_RANK = { High: 1, Medium: 2, Low: 3 };
const STATUS_RANK = { Pending: 1, "In Progress": 2, Completed: 3 };

function Tasks() {
  const role = localStorage.getItem("role") || "Intern";

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("");

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getTasks()
      .then((data) => {
        if (isCancelled) return;
        setTasks(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load tasks."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const refreshTasks = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingTask(null);
  };

  const handleAddTask = async (taskData) => {
    try {
      await addTask(taskData);
      toast.success("Task created successfully");
      handleCloseFormModal();
      refreshTasks();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create task");
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      await updateTask(id, taskData);
      toast.success("Task updated successfully");
      handleCloseFormModal();
      refreshTasks();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update task");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    try {
      await deleteTask(deletingTask.id);
      toast.success("Task deleted");
      setDeletingTask(null);
      refreshTasks();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete task");
    } finally {
      setIsDeleting(false);
    }
  };

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const inProgressCount = tasks.filter(
    (t) => t.status === "In Progress"
  ).length;
  const pendingCount = tasks.filter((t) => t.status === "Pending").length;

  let filteredTasks = tasks.filter((task) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      task.title?.toLowerCase().includes(query) ||
      task.assigned_name?.toLowerCase().includes(query);
    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;
    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  if (sortBy === "date") {
    filteredTasks = [...filteredTasks].sort(
      (a, b) =>
        (parseCalendarDate(a.end_date || "9999-12-31")?.getTime() ?? Infinity) -
        (parseCalendarDate(b.end_date || "9999-12-31")?.getTime() ?? Infinity)
    );
  } else if (sortBy === "priority") {
    filteredTasks = [...filteredTasks].sort(
      (a, b) =>
        (PRIORITY_RANK[a.priority] || 99) - (PRIORITY_RANK[b.priority] || 99)
    );
  } else if (sortBy === "status") {
    filteredTasks = [...filteredTasks].sort(
      (a, b) => (STATUS_RANK[a.status] || 99) - (STATUS_RANK[b.status] || 99)
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title={role === "Mentor" ? "Task Management" : "My Tasks"}
          description={
            role === "Mentor"
              ? "Assign, prioritize, and monitor tasks across interns."
              : "Review tasks assigned to you and inspect deadlines and details."
          }
          actions={
            role === "Mentor" && (
              <Button variant="primary" onClick={handleOpenCreate}>
                <FaPlus size={12} />
                <span>Create Task</span>
              </Button>
            )
          }
        />

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={totalCount}
            icon={<FaTasks size={18} />}
            accent="brand"
          />
          <StatCard
            title="Completed"
            value={completedCount}
            icon={<FaCheckCircle size={18} />}
            accent="success"
          />
          <StatCard
            title="In Progress"
            value={inProgressCount}
            icon={<FaSpinner size={18} />}
            accent="info"
          />
          <StatCard
            title="Pending"
            value={pendingCount}
            icon={<FaClock size={18} />}
            accent="warning"
          />
        </div>

        <TaskFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {loading ? (
          <Card className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-12 rounded-xl bg-[var(--bg-surface-subtle)]"
              />
            ))}
          </Card>
        ) : error ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {error}
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setLoading(true);
                    refreshTasks();
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <TaskTable
            tasks={filteredTasks}
            role={role}
            onView={setViewingTask}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
            onCreateNew={handleOpenCreate}
          />
        )}
      </div>

      {/* Mentor Create / Edit Task Modal */}
      {role === "Mentor" && (
        <Modal
          isOpen={isFormModalOpen}
          onClose={handleCloseFormModal}
          title={editingTask ? "Edit Task" : "Create New Task"}
          description={
            editingTask
              ? "Update task details, priority, status, or assignee."
              : "Assign a new internship task with a due date and priority."
          }
          size="lg"
        >
          <TaskForm
            key={editingTask?.id || "new"}
            addTask={handleAddTask}
            updateTask={handleUpdateTask}
            editingTask={editingTask}
            onCancel={handleCloseFormModal}
          />
        </Modal>
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal
        task={viewingTask}
        role={role}
        onClose={() => setViewingTask(null)}
        onEdit={role === "Mentor" ? handleOpenEdit : null}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        loading={isDeleting}
      />
    </DashboardLayout>
  );
}

export default Tasks;
