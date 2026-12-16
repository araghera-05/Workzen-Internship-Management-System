import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";

/**
 * Standardized Recharts card container with min-w-0 layout protection
 * and consistent empty-state handling.
 */
function ChartCard({
  title,
  description,
  headerAction = null,
  isEmpty = false,
  emptyTitle = "No data available",
  emptyDescription = "Data will appear once records are added.",
  emptyIcon = null,
  height = 280,
  className = "",
  children,
}) {
  return (
    <Card
      title={title}
      description={description}
      headerAction={headerAction}
      className={`min-w-0 ${className}`}
    >
      {isEmpty ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          className="py-10"
        />
      ) : (
        <div
          className="w-full min-w-0"
          style={{ height: typeof height === "number" ? `${height}px` : height }}
        >
          {children}
        </div>
      )}
    </Card>
  );
}

export default ChartCard;
