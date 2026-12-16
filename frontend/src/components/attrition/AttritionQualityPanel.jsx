import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { Badge, Card } from "../ui";

/**
 * Displays data-quality diagnostics: duplicate Employee IDs vs identical duplicate rows,
 * missing cell counts per column, and original-to-canonical header mapping.
 */
function AttritionQualityPanel({ dataset }) {
  if (!dataset) return null;

  const duplicates = dataset.duplicate_summary || {};
  const missingCounts = dataset.column_missing_counts || {};
  const mapping = dataset.column_mapping || {};

  const duplicateIdCount = duplicates.duplicateEmployeeIdExtraCount || 0;
  const duplicateIdRows = duplicates.duplicateEmployeeIdAffectedRows || [];
  const identicalRowCount = duplicates.identicalDuplicateExtraCount || 0;
  const identicalRowNums = duplicates.identicalDuplicateAffectedRows || [];

  const columnsWithMissing = Object.entries(missingCounts).filter(
    ([, count]) => Number(count) > 0
  );

  const hasQualityWarnings =
    duplicateIdCount > 0 ||
    identicalRowCount > 0 ||
    columnsWithMissing.length > 0;

  return (
    <Card
      title="Data Quality & Validation Report"
      description={`File: ${dataset.file_name} (${dataset.file_type?.toUpperCase()}, ${(
        dataset.file_size_bytes / 1024
      ).toFixed(1)} KB)`}
      headerAction={
        <Badge variant={hasQualityWarnings ? "warning" : "success"} dot>
          {hasQualityWarnings ? "Warnings Detected" : "Clean Dataset"}
        </Badge>
      }
    >
      <div className="space-y-4 text-sm">
        {/* Duplicate Warnings */}
        {(duplicateIdCount > 0 || identicalRowCount > 0) && (
          <div className="rounded-xl border border-amber-500/30 bg-[var(--status-warning-soft)] p-4 text-xs text-[var(--status-warning)]">
            <div className="flex items-start gap-2.5">
              <FaExclamationTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1.5">
                <p className="font-semibold">
                  Duplicate Records Preserved in Analytics
                </p>
                {duplicateIdCount > 0 && (
                  <p>
                    <span className="font-semibold">
                      Duplicate Employee IDs:
                    </span>{" "}
                    {duplicateIdCount} extra occurrence(s) beyond first entry
                    (affected rows: {duplicateIdRows.join(", ")}).
                  </p>
                )}
                {identicalRowCount > 0 && (
                  <p>
                    <span className="font-semibold">
                      Identical Duplicate Rows:
                    </span>{" "}
                    {identicalRowCount} extra identical row(s) (affected rows:{" "}
                    {identicalRowNums.join(", ")}).
                  </p>
                )}
                <p className="opacity-90">
                  {duplicates.disclosure ||
                    "Duplicate records are preserved and included in analytics calculations."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Missing Optional Values */}
        {columnsWithMissing.length > 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-xs">
            <p className="mb-2 font-semibold text-[var(--text-primary)]">
              Missing Optional Values (not fabricated; omitted from optional
              column breakdowns)
            </p>
            <div className="flex flex-wrap gap-2">
              {columnsWithMissing.map(([col, count]) => (
                <Badge key={col} variant="warning">
                  {col}: {count} missing
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[var(--status-success)]">
            <FaCheckCircle size={13} />
            <span>No missing values detected across any column.</span>
          </div>
        )}

        {/* Column Mapping */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Recognized Column Mapping ({Object.keys(mapping).length} mapped of{" "}
            {(dataset.original_columns || []).length} columns)
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(mapping).map(([canonical, original]) => (
              <Badge key={canonical} variant="info">
                {original} → {canonical}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default AttritionQualityPanel;
