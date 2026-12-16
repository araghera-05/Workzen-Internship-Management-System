/**
 * Semantic status Badge component for tasks, attendance, roles, and labels.
 */

const VARIANT_CLASSES = {
  success:
    "bg-[var(--status-success-soft)] text-[var(--status-success)]",
  warning:
    "bg-[var(--status-warning-soft)] text-[var(--status-warning)]",
  danger:
    "bg-[var(--status-danger-soft)] text-[var(--status-danger)]",
  info:
    "bg-[var(--status-info-soft)] text-[var(--status-info)]",
  violet:
    "bg-[var(--status-violet-soft)] text-[var(--status-violet)]",
  neutral:
    "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]",
};

const SIZE_CLASSES = {
  small: "px-2.5 py-0.5 text-xs",
  medium: "px-3 py-1 text-xs",
};

function Badge({
  children,
  variant = "neutral",
  size = "small",
  dot = false,
  className = "",
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.small;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium leading-5 whitespace-nowrap ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current"
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
