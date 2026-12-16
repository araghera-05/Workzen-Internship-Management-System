import { FaSearch, FaTimes } from "react-icons/fa";
import { Button } from "../ui";

/**
 * Search, priority, status, and sort toolbar for the Tasks page.
 */
function TaskFilters({
  searchTerm,
  setSearchTerm,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
}) {
  const hasFilters =
    Boolean(searchTerm) ||
    priorityFilter !== "All" ||
    statusFilter !== "All" ||
    Boolean(sortBy);

  const handleReset = () => {
    setSearchTerm("");
    setPriorityFilter("All");
    setStatusFilter("All");
    setSortBy("");
  };

  const controlClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <FaSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            aria-label="Search tasks"
            placeholder="Search by title or assignee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`${controlClass} pl-9`}
          />
        </div>

        <div className="lg:col-span-2">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className={controlClass}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={controlClass}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="flex items-center gap-2 lg:col-span-3">
          <select
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={controlClass}
          >
            <option value="">Newest Created</option>
            <option value="date">Due Date (Earliest)</option>
            <option value="priority">Priority (High → Low)</option>
            <option value="status">Status</option>
          </select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="small"
              onClick={handleReset}
              title="Reset filters"
              aria-label="Reset filters"
              className="shrink-0"
            >
              <FaTimes size={13} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskFilters;
