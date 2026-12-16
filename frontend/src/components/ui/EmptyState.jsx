import { FaInbox } from "react-icons/fa";

/**
 * Reusable EmptyState placeholder for tables, lists, and analytics panels.
 */

function EmptyState({
  icon = null,
  title,
  description,
  action = null,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center ${className}`}
    >
      <div
        aria-hidden="true"
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
      >
        {icon || <FaInbox size={20} />}
      </div>

      {title && (
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          {title}
        </h3>
      )}

      {description && (
        <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
