import { FaEdit, FaStar, FaTrash } from "react-icons/fa";
import { Badge, Button } from "../ui";

/**
 * Single feedback entry card displaying full message, rating, author/recipient, and Mentor actions.
 */
function FeedbackRow({ feedback, role, onEdit, onDelete }) {
  const numericRating = Number(feedback.rating) || 0;
  const personName =
    role === "Mentor" ? feedback.intern_name : feedback.mentor_name;

  return (
    <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs transition-colors">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {feedback.title}
            </h3>
            {numericRating > 0 && (
              <Badge variant="warning">
                <span className="tabular-nums">{numericRating} / 5</span>
              </Badge>
            )}
          </div>

          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {personName
              ? role === "Mentor"
                ? `For ${personName}`
                : `From ${personName}`
              : ""}
            {personName && feedback.created_at ? " • " : ""}
            {feedback.created_at
              ? new Date(feedback.created_at).toLocaleDateString()
              : ""}
          </p>
        </div>

        {/* Visual star rating */}
        <div
          aria-label={`Rated ${numericRating} out of 5 stars`}
          className="flex shrink-0 items-center gap-1"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <FaStar
              key={star}
              size={14}
              className={
                star <= numericRating
                  ? "text-amber-400"
                  : "text-[var(--border-strong)]"
              }
            />
          ))}
        </div>
      </div>

      {feedback.message && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
          {feedback.message}
        </p>
      )}

      {role === "Mentor" && (
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
          <Button
            variant="outline"
            size="small"
            onClick={() => onEdit(feedback)}
          >
            <FaEdit size={12} />
            <span>Edit</span>
          </Button>
          <Button
            variant="danger"
            size="small"
            onClick={() => onDelete(feedback)}
          >
            <FaTrash size={12} />
            <span>Delete</span>
          </Button>
        </div>
      )}
    </article>
  );
}

export default FeedbackRow;
