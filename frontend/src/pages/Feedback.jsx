import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FaCommentDots,
  FaExclamationTriangle,
  FaPlus,
  FaSearch,
  FaStar,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  PageHeader,
  StatCard,
} from "../components/ui";
import FeedbackForm from "../components/feedback/FeedbackForm";
import FeedbackTable from "../components/feedback/FeedbackTable";
import {
  addFeedback,
  deleteFeedback,
  getFeedbacks,
  updateFeedback,
} from "../services/authService";

function Feedback() {
  const role = localStorage.getItem("role") || "Intern";

  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [deletingFeedback, setDeletingFeedback] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getFeedbacks()
      .then((data) => {
        if (isCancelled) return;
        setFeedbacks(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load feedback records."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const refreshFeedbacks = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleOpenCreate = () => {
    setEditingFeedback(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingFeedback(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingFeedback(null);
  };

  const handleAddFeedback = async (feedbackData) => {
    try {
      await addFeedback(feedbackData);
      toast.success("Feedback submitted successfully");
      handleCloseForm();
      refreshFeedbacks();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to submit feedback"
      );
    }
  };

  const handleUpdateFeedback = async (id, feedbackData) => {
    try {
      await updateFeedback(id, feedbackData);
      toast.success("Feedback updated successfully");
      handleCloseForm();
      refreshFeedbacks();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update feedback"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFeedback) return;
    setIsDeleting(true);
    try {
      await deleteFeedback(deletingFeedback.id);
      toast.success("Feedback deleted");
      setDeletingFeedback(null);
      refreshFeedbacks();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to delete feedback"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const ratedFeedbacks = feedbacks.filter((f) => Number(f.rating) > 0);
  const averageRating =
    ratedFeedbacks.length > 0
      ? (
          ratedFeedbacks.reduce((sum, f) => sum + Number(f.rating), 0) /
          ratedFeedbacks.length
        ).toFixed(1)
      : null;

  const latestRating =
    ratedFeedbacks.length > 0 ? Number(ratedFeedbacks[0].rating) : null;

  const filteredFeedbacks = feedbacks.filter((item) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      !query ||
      item.title?.toLowerCase().includes(query) ||
      item.message?.toLowerCase().includes(query) ||
      item.intern_name?.toLowerCase().includes(query) ||
      item.mentor_name?.toLowerCase().includes(query);

    const matchesRating =
      ratingFilter === "All" || Number(item.rating) === Number(ratingFilter);

    return matchesSearch && matchesRating;
  });

  const hasFilters = Boolean(searchTerm) || ratingFilter !== "All";

  const controlClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title={role === "Mentor" ? "Feedback Management" : "My Feedback"}
          description={
            role === "Mentor"
              ? "Evaluate intern performance with structured feedback and star ratings."
              : "Review feedback and ratings shared by your mentor."
          }
          actions={
            role === "Mentor" && (
              <Button variant="primary" onClick={handleOpenCreate}>
                <FaPlus size={12} />
                <span>Give Feedback</span>
              </Button>
            )
          }
        />

        {/* Summary Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Feedback"
            value={feedbacks.length}
            icon={<FaCommentDots size={18} />}
            accent="brand"
          />
          <StatCard
            title="Average Rating"
            value={averageRating !== null ? `${averageRating} / 5` : "N/A"}
            icon={<FaStar size={18} />}
            accent="warning"
            trend={
              ratedFeedbacks.length > 0
                ? {
                    value: `${ratedFeedbacks.length} rated`,
                    direction:
                      Number(averageRating) >= 4 ? "up" : "neutral",
                  }
                : null
            }
          />
          <StatCard
            title="Latest Rating"
            value={latestRating !== null ? `${latestRating} / 5` : "—"}
            icon={<FaStar size={18} />}
            accent="success"
          />
        </div>

        {/* Search & Rating Filter */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <FaSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="text"
                aria-label="Search feedback"
                placeholder="Search title, message, or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${controlClass} pl-9`}
              />
            </div>

            <div className="flex items-center gap-2 sm:col-span-5">
              <select
                aria-label="Filter by rating"
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className={controlClass}
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => {
                    setSearchTerm("");
                    setRatingFilter("All");
                  }}
                  title="Clear filters"
                  aria-label="Clear filters"
                  className="shrink-0"
                >
                  <FaTimes size={13} />
                </Button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <Card className="space-y-4 animate-pulse">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-24 rounded-xl bg-[var(--bg-surface-subtle)]"
              />
            ))}
          </Card>
        ) : error ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {error}
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setLoading(true);
                    refreshFeedbacks();
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <FeedbackTable
            feedbacks={filteredFeedbacks}
            role={role}
            onEdit={handleOpenEdit}
            onDelete={setDeletingFeedback}
            onCreateNew={role === "Mentor" ? handleOpenCreate : null}
          />
        )}
      </div>

      {/* Mentor Give / Edit Feedback Modal */}
      {role === "Mentor" && (
        <Modal
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          title={editingFeedback ? "Edit Feedback" : "Give Feedback"}
          description="Provide constructive evaluation and a 1–5 star rating."
          size="md"
        >
          <FeedbackForm
            key={editingFeedback?.id || "new"}
            addFeedback={handleAddFeedback}
            updateFeedback={handleUpdateFeedback}
            editingFeedback={editingFeedback}
            onCancel={handleCloseForm}
          />
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingFeedback)}
        onClose={() => setDeletingFeedback(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Feedback"
        message={`Are you sure you want to delete "${deletingFeedback?.title}"? This action cannot be undone.`}
        loading={isDeleting}
      />
    </DashboardLayout>
  );
}

export default Feedback;
