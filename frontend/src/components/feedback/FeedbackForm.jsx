import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { getInterns } from "../../services/authService";
import { Button } from "../ui";

const buildInitialFeedback = (editingFeedback) => ({
  intern_id: editingFeedback?.intern_id
    ? String(editingFeedback.intern_id)
    : "",
  title: editingFeedback?.title || "",
  message: editingFeedback?.message || "",
  rating: editingFeedback?.rating ? Number(editingFeedback.rating) : 0,
});

/**
 * Mentor feedback submission and editing form with an interactive 5-star rating input.
 * Remount via key={editingFeedback?.id || "new"} when switching modes.
 */
function FeedbackForm({
  addFeedback,
  updateFeedback,
  editingFeedback,
  onCancel,
}) {
  const [interns, setInterns] = useState([]);
  const [feedback, setFeedback] = useState(() =>
    buildInitialFeedback(editingFeedback)
  );
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingError, setRatingError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getInterns()
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setInterns(data);
        }
      })
      .catch(() => {
        // Handled silently; dropdown falls back to empty list
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFeedback((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectRating = (star) => {
    setRatingError("");
    setFeedback((prev) => ({ ...prev, rating: star }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!feedback.rating || feedback.rating < 1 || feedback.rating > 5) {
      setRatingError("Please select a star rating from 1 to 5.");
      return;
    }

    setSubmitting(true);
    const payload = {
      intern_id: feedback.intern_id,
      title: feedback.title.trim(),
      message: feedback.message.trim(),
      rating: Number(feedback.rating),
    };

    try {
      if (editingFeedback) {
        await updateFeedback(editingFeedback.id, payload);
      } else {
        await addFeedback(payload);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating || feedback.rating;
  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="feedback-intern"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Intern
        </label>
        <select
          id="feedback-intern"
          name="intern_id"
          value={feedback.intern_id}
          onChange={handleChange}
          className={inputClass}
          disabled={Boolean(editingFeedback)}
          required
        >
          <option value="">Select Intern</option>
          {interns.map((intern) => (
            <option key={intern.id} value={intern.id}>
              {intern.full_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="feedback-title"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Feedback Title
        </label>
        <input
          id="feedback-title"
          type="text"
          name="title"
          placeholder="e.g., Strong API debugging and communication"
          value={feedback.title}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Rating
        </span>
        <div
          role="radiogroup"
          aria-label="Star rating"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= activeRating;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={feedback.rating === star}
                aria-label={`Rate ${star} out of 5 stars`}
                onClick={() => handleSelectRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                <FaStar
                  size={20}
                  className={
                    filled
                      ? "text-amber-400"
                      : "text-[var(--border-strong)]"
                  }
                />
              </button>
            );
          })}
          <span className="ml-2 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            {feedback.rating > 0
              ? `${feedback.rating} / 5 Stars`
              : "Click a star to rate"}
          </span>
        </div>
        {ratingError && (
          <p className="mt-1.5 text-xs font-medium text-[var(--status-danger)]">
            {ratingError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="feedback-message"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Feedback Message
        </label>
        <textarea
          id="feedback-message"
          name="message"
          placeholder="Share specific observations, strengths, and areas for improvement..."
          value={feedback.message}
          onChange={handleChange}
          className={inputClass}
          rows="4"
          required
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={submitting}>
          {editingFeedback ? "Update Feedback" : "Submit Feedback"}
        </Button>
      </div>
    </form>
  );
}

export default FeedbackForm;
