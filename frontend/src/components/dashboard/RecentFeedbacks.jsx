import { Link } from "react-router-dom";
import { FaArrowRight, FaCommentDots, FaStar } from "react-icons/fa";
import { Badge, Card, EmptyState } from "../ui";

/**
 * Displays up to 5 recent feedback entries from GET /api/feedback.
 */
function RecentFeedbacks({ feedbacks = [], role = "Intern" }) {
  const recentFeedbacks = feedbacks.slice(0, 5);

  return (
    <Card
      title="Recent Feedback"
      description={
        role === "Mentor"
          ? "Latest evaluations you shared with interns"
          : "Recent mentor feedback and ratings"
      }
      headerAction={
        <Link
          to="/feedback"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-hover)]"
        >
          <span>View all</span>
          <FaArrowRight size={11} />
        </Link>
      }
    >
      {recentFeedbacks.length === 0 ? (
        <EmptyState
          icon={<FaCommentDots size={18} />}
          title="No feedback yet"
          description={
            role === "Mentor"
              ? "Feedback submitted for interns will appear here."
              : "Mentor evaluations and ratings will appear here."
          }
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recentFeedbacks.map((item) => (
            <li key={item.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {role === "Mentor" && item.intern_name
                      ? `For ${item.intern_name}`
                      : item.mentor_name
                      ? `From ${item.mentor_name}`
                      : "Evaluation"}
                    {item.created_at
                      ? ` • ${new Date(item.created_at).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>

                {item.rating && (
                  <Badge variant="warning" className="shrink-0">
                    <FaStar size={10} />
                    <span className="tabular-nums">{item.rating}/5</span>
                  </Badge>
                )}
              </div>

              {item.message && (
                <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {item.message}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentFeedbacks;
