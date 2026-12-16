/**
 * Compact, theme-aware KPI StatCard for dashboards and analytics views.
 * Supports title, value, optional icon, optional trend (string or { value, direction, label }),
 * and semantic accent styling using CSS theme variables.
 */

const ACCENT_CLASSES = {
  brand: "bg-[var(--brand-soft)] text-[var(--brand-primary)]",
  success: "bg-[var(--status-success-soft)] text-[var(--status-success)]",
  warning: "bg-[var(--status-warning-soft)] text-[var(--status-warning)]",
  danger: "bg-[var(--status-danger-soft)] text-[var(--status-danger)]",
  info: "bg-[var(--status-info-soft)] text-[var(--status-info)]",
  violet: "bg-[var(--status-violet-soft)] text-[var(--status-violet)]",
};

const TREND_CLASSES = {
  up: "bg-[var(--status-success-soft)] text-[var(--status-success)]",
  down: "bg-[var(--status-danger-soft)] text-[var(--status-danger)]",
  neutral: "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]",
};

function StatCard({
  title,
  value,
  icon = null,
  trend = null,
  accent = "brand",
  className = "",
}) {
  const accentClass = ACCENT_CLASSES[accent] || ACCENT_CLASSES.brand;

  const trendObj =
    typeof trend === "string"
      ? { value: trend, direction: "neutral", label: "" }
      : trend;

  const trendClass = trendObj
    ? TREND_CLASSES[trendObj.direction] || TREND_CLASSES.neutral
    : "";

  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs transition-colors duration-150 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--text-secondary)]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)] sm:text-3xl">
            {value}
          </p>
        </div>

        {icon && (
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentClass}`}
          >
            {icon}
          </div>
        )}
      </div>

      {trendObj && trendObj.value && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium tabular-nums ${trendClass}`}
          >
            {trendObj.value}
          </span>
          {trendObj.label && (
            <span className="truncate text-[var(--text-muted)]">
              {trendObj.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default StatCard;
