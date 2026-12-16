import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatDisplayDate } from "../utils/dateUtils";
import {
  FaCalendarAlt,
  FaExclamationTriangle,
  FaFileAlt,
  FaPlus,
  FaSearch,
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
import ReportForm from "../components/reports/ReportForm";
import ReportTable from "../components/reports/ReportTable";
import ReportDetailModal from "../components/reports/ReportDetailModal";
import {
  addReport,
  deleteReport,
  getReports,
  updateReport,
} from "../services/authService";

const readStoredRole = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return localStorage.getItem("role") || user?.role || "Intern";
  } catch {
    return localStorage.getItem("role") || "Intern";
  }
};

function Reports() {
  const role = readStoredRole();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [weekFilter, setWeekFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("Newest");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [viewingReport, setViewingReport] = useState(null);
  const [deletingReport, setDeletingReport] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getReports()
      .then((data) => {
        if (isCancelled) return;
        setReports(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load weekly reports."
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

  const refreshReports = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleOpenCreate = () => {
    setEditingReport(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (report) => {
    setEditingReport(report);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingReport(null);
  };

  const handleSubmitReport = async (reportData) => {
    try {
      if (editingReport) {
        await updateReport(editingReport.id, reportData);
        toast.success("Weekly report updated");
      } else {
        await addReport(reportData);
        toast.success("Weekly report submitted");
      }
      handleCloseForm();
      refreshReports();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to save weekly report"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReport) return;
    setIsDeleting(true);
    try {
      await deleteReport(deletingReport.id);
      toast.success("Report deleted");
      setDeletingReport(null);
      refreshReports();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete report");
    } finally {
      setIsDeleting(false);
    }
  };

  const availableWeeks = Array.from(
    new Set([
      "Week 1",
      "Week 2",
      "Week 3",
      "Week 4",
      ...reports.map((r) => r.week).filter(Boolean),
    ])
  );

  const latestReport = reports[0] || null;

  let filteredReports = reports.filter((report) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      report.title?.toLowerCase().includes(query) ||
      report.description?.toLowerCase().includes(query) ||
      report.intern_name?.toLowerCase().includes(query);
    const matchesWeek =
      weekFilter === "All" || report.week === weekFilter;
    return matchesSearch && matchesWeek;
  });

  if (sortOrder === "Newest") {
    filteredReports = [...filteredReports].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  } else if (sortOrder === "Oldest") {
    filteredReports = [...filteredReports].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  }

  const hasFilters =
    Boolean(searchTerm) || weekFilter !== "All" || sortOrder !== "Newest";

  const resetFilters = () => {
    setSearchTerm("");
    setWeekFilter("All");
    setSortOrder("Newest");
  };

  const controlClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Weekly Reports"
          description={
            role === "Intern"
              ? "Submit and maintain your week-by-week internship progress reports."
              : "Review weekly progress reports submitted by interns."
          }
          actions={
            role === "Intern" && (
              <Button variant="primary" onClick={handleOpenCreate}>
                <FaPlus size={12} />
                <span>Submit Report</span>
              </Button>
            )
          }
        />

        {/* Summary Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title={role === "Mentor" ? "Intern Reports" : "Submitted Reports"}
            value={reports.length}
            icon={<FaFileAlt size={18} />}
            accent="violet"
          />
          <StatCard
            title="Latest Week"
            value={latestReport?.week || "—"}
            icon={<FaCalendarAlt size={18} />}
            accent="brand"
          />
          <StatCard
            title="Last Submission"
            value={formatDisplayDate(latestReport?.submission_date, undefined, "—")}
            icon={<FaCalendarAlt size={18} />}
            accent="success"
          />
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <FaSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="text"
                aria-label="Search reports"
                placeholder={
                  role === "Mentor"
                    ? "Search by intern, title, or summary..."
                    : "Search by title or summary..."
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${controlClass} pl-9`}
              />
            </div>

            <div className="lg:col-span-3">
              <select
                aria-label="Filter by week"
                value={weekFilter}
                onChange={(e) => setWeekFilter(e.target.value)}
                className={controlClass}
              >
                <option value="All">All Weeks</option>
                {availableWeeks.map((week) => (
                  <option key={week} value={week}>
                    {week}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 lg:col-span-4">
              <select
                aria-label="Sort reports"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={controlClass}
              >
                <option value="Newest">Newest First</option>
                <option value="Oldest">Oldest First</option>
              </select>

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="small"
                  onClick={resetFilters}
                  title="Reset filters"
                  aria-label="Reset filters"
                  className="shrink-0"
                >
                  <FaTimes size={13} />
                </Button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <Card className="space-y-3 animate-pulse">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-12 rounded-xl bg-[var(--bg-surface-subtle)]"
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
                    refreshReports();
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <ReportTable
            reports={filteredReports}
            role={role}
            onView={setViewingReport}
            onEdit={handleOpenEdit}
            onDelete={setDeletingReport}
            onCreateNew={role === "Intern" ? handleOpenCreate : null}
          />
        )}
      </div>

      {/* Intern Submit / Edit Report Modal */}
      {role === "Intern" && (
        <Modal
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          title={editingReport ? "Edit Weekly Report" : "Submit Weekly Report"}
          description="Document completed tasks and outline your plans for next week."
          size="lg"
        >
          <ReportForm
            key={editingReport?.id || "new"}
            onSubmitReport={handleSubmitReport}
            editingReport={editingReport}
            onCancel={handleCloseForm}
          />
        </Modal>
      )}

      {/* Report Detail Modal */}
      <ReportDetailModal
        report={viewingReport}
        role={role}
        onClose={() => setViewingReport(null)}
        onEdit={role === "Intern" ? handleOpenEdit : null}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingReport)}
        onClose={() => setDeletingReport(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Weekly Report"
        message={`Are you sure you want to delete "${deletingReport?.title}"? This action cannot be undone.`}
        loading={isDeleting}
      />
    </DashboardLayout>
  );
}

export default Reports;
