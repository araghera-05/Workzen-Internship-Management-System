import { FaCommentDots } from "react-icons/fa";
import { Button, Card, EmptyState } from "../ui";
import FeedbackRow from "./FeedbackRow";

/**
 * Feedback history list supporting Mentor and Intern views.
 */
function FeedbackTable({
  feedbacks,
  role,
  onEdit,
  onDelete,
  onCreateNew = null,
}) {
  return (
    <Card
      title="Feedback History"
      description={
        role === "Mentor"
          ? "Evaluations and star ratings you shared with interns"
          : "Performance feedback and ratings from your mentor"
      }
    >
      {feedbacks.length === 0 ? (
        <EmptyState
          icon={<FaCommentDots size={20} />}
          title="No feedback found"
          description={
            role === "Mentor"
              ? "Share constructive feedback and ratings with interns, or adjust your filters."
              : "Feedback shared by your mentor will appear here."
          }
          action={
            role === "Mentor" && onCreateNew ? (
              <Button variant="primary" size="small" onClick={onCreateNew}>
                Give Feedback
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-4">
          {feedbacks.map((feedback) => (
            <FeedbackRow
              key={feedback.id}
              feedback={feedback}
              role={role}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

export default FeedbackTable;
