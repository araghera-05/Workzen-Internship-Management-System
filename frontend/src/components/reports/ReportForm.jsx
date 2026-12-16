import { useState } from "react";
import { getTodayDateString, toDateInputValue } from "../../utils/dateUtils";
import { Button } from "../ui";

const parseReportDescription = (description = "") => {
  const parts = description.split("Next Week Plans:");
  const completedTasks =
    parts[0]?.replace("Completed Tasks:", "")?.trim() || "";
  const nextWeekPlans = parts[1]?.trim() || "";
  return { completedTasks, nextWeekPlans };
};

const buildInitialReport = (editingReport) => {
  const { completedTasks, nextWeekPlans } = parseReportDescription(
    editingReport?.description || ""
  );

  return {
    title: editingReport?.title || "",
    week: editingReport?.week?.replace("Week ", "")?.trim() || "",
    completedTasks,
    nextWeekPlans,
    submission_date: toDateInputValue(editingReport?.submission_date),
  };
};

/**
 * Weekly report submission and editing form for Interns.
 * Preserves exact description serialization ("Completed Tasks:\n...\n\nNext Week Plans:\n...").
 */
function ReportForm({ onSubmitReport, editingReport, onCancel }) {
  const [report, setReport] = useState(() =>
    buildInitialReport(editingReport)
  );
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setReport((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    const payload = {
      week: `Week ${report.week}`,
      title: report.title.trim(),
      description: `Completed Tasks:\n${report.completedTasks.trim()}\n\nNext Week Plans:\n${report.nextWeekPlans.trim()}`,
      ...(editingReport
        ? {
            submission_date:
              report.submission_date || getTodayDateString(),
          }
        : {}),
    };

    try {
      await onSubmitReport(payload);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-title"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Report Title
          </label>
          <input
            id="report-title"
            type="text"
            name="title"
            placeholder="e.g., Sprint 2 API Integration"
            value={report.title}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label
            htmlFor="report-week"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Week Number
          </label>
          <input
            id="report-week"
            type="number"
            min="1"
            name="week"
            placeholder="e.g., 1"
            value={report.week}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="report-completed"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Completed Tasks
        </label>
        <textarea
          id="report-completed"
          name="completedTasks"
          placeholder="Summarize tasks and milestones completed this week..."
          value={report.completedTasks}
          onChange={handleChange}
          className={inputClass}
          rows="4"
          required
        />
      </div>

      <div>
        <label
          htmlFor="report-next-week"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Next Week Plans
        </label>
        <textarea
          id="report-next-week"
          name="nextWeekPlans"
          placeholder="Outline planned tasks and goals for next week..."
          value={report.nextWeekPlans}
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
          {editingReport ? "Update Report" : "Submit Report"}
        </Button>
      </div>
    </form>
  );
}

export default ReportForm;
