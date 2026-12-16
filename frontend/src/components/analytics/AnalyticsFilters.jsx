import { FaFilter, FaSyncAlt, FaTimes } from "react-icons/fa";
import { Button } from "../ui";

/**
 * Filter bar for Workforce Analytics supporting Intern selection and date range.
 */
function AnalyticsFilters({
  interns = [],
  filters,
  onChange,
  onReset,
  onRefresh,
  loading = false,
}) {
  const hasActiveFilters =
    Boolean(filters.internId) || Boolean(filters.from) || Boolean(filters.to);

  const controlClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <FaFilter size={11} />
          <span>Analytics Filters</span>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button variant="ghost" size="small" onClick={onReset}>
              <FaTimes size={12} />
              <span>Reset Filters</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="small"
            onClick={onRefresh}
            disabled={loading}
          >
            <FaSyncAlt size={11} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="analytics-intern-filter"
            className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Intern Scope
          </label>
          <select
            id="analytics-intern-filter"
            name="internId"
            value={filters.internId}
            onChange={(e) => onChange("internId", e.target.value)}
            className={controlClass}
          >
            <option value="">All Interns</option>
            {interns.map((intern) => (
              <option key={intern.id} value={intern.id}>
                {intern.full_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="analytics-from-date"
            className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
          >
            From Date
          </label>
          <input
            id="analytics-from-date"
            type="date"
            name="from"
            value={filters.from}
            onChange={(e) => onChange("from", e.target.value)}
            className={controlClass}
          />
        </div>

        <div>
          <label
            htmlFor="analytics-to-date"
            className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
          >
            To Date
          </label>
          <input
            id="analytics-to-date"
            type="date"
            name="to"
            value={filters.to}
            onChange={(e) => onChange("to", e.target.value)}
            className={controlClass}
          />
        </div>
      </div>
    </div>
  );
}

export default AnalyticsFilters;
