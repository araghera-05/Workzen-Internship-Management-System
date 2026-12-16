import { formatDisplayDate } from "../../utils/dateUtils";
import { Badge, Button, Modal } from "../ui";

const parseSections = (description = "") => {
  const parts = description.split("Next Week Plans:");
  const completedTasks =
    parts[0]?.replace("Completed Tasks:", "")?.trim() || "None listed.";
  const nextWeekPlans = parts[1]?.trim() || "None listed.";
  return { completedTasks, nextWeekPlans };
};

/**
 * Modal displaying full un-truncated weekly report details.
 */
function ReportDetailModal({ report, role, onClose, onEdit }) {
  if (!report) return null;

  const { completedTasks, nextWeekPlans } = parseSections(
    report.description || ""
  );

  return (
    <Modal
      isOpen={Boolean(report)}
      onClose={onClose}
      title={report.title}
      description="Weekly report details"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {role === "Intern" && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(report);
              }}
            >
              Edit Report
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          {role === "Mentor" && report.intern_name && (
            <Badge variant="info" size="medium">
              Intern: {report.intern_name}
            </Badge>
          )}
          <Badge variant="violet" size="medium">
            {report.week}
          </Badge>
          <Badge variant="success" dot size="medium">
            Submitted
          </Badge>
          {report.submission_date && (
            <span className="text-xs tabular-nums text-[var(--text-muted)]">
              Submission date:{" "}
              {formatDisplayDate(report.submission_date)}
            </span>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Completed Tasks
          </p>
          <p className="whitespace-pre-line rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 leading-relaxed text-[var(--text-primary)]">
            {completedTasks}
          </p>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Next Week Plans
          </p>
          <p className="whitespace-pre-line rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 leading-relaxed text-[var(--text-primary)]">
            {nextWeekPlans}
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default ReportDetailModal;
