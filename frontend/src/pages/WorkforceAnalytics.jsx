import { useEffect, useState } from "react";
import {
  FaCalendarCheck,
  FaCheckCircle,
  FaExclamationTriangle,
  FaFileAlt,
  FaInfoCircle,
  FaStar,
  FaSyncAlt,
  FaTasks,
  FaUsers,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import { Badge, Button, Card, PageHeader, StatCard } from "../components/ui";
import AnalyticsFilters from "../components/analytics/AnalyticsFilters";
import TaskAnalyticsCharts from "../components/analytics/TaskAnalyticsCharts";
import AttendanceAnalyticsCharts from "../components/analytics/AttendanceAnalyticsCharts";
import ReportFeedbackCharts from "../components/analytics/ReportFeedbackCharts";
import InternComparisonSection from "../components/analytics/InternComparisonSection";
import WorkforceSkeleton from "../components/analytics/WorkforceSkeleton";
import { getWorkforceAnalytics } from "../services/authService";

function WorkforceAnalytics() {
  const [filters, setFilters] = useState({
    internId: "",
    from: "",
    to: "",
  });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    getWorkforceAnalytics(filters)
      .then((data) => {
        if (isCancelled) return;
        setAnalytics(data);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load workforce analytics."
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
  }, [filters, reloadKey]);

  const handleFilterChange = (field, value) => {
    setLoading(true);
    setError("");
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setLoading(true);
    setError("");
    setFilters({ internId: "", from: "", to: "" });
  };

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  const overview = analytics?.overview;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Workforce Analytics"
          description="Organization-wide internship metrics aggregated from PostgreSQL across tasks, attendance, intern reports, and mentor feedback."
          actions={
            <Badge variant="violet" size="medium" dot>
              Mentor Analytics
            </Badge>
          }
        />

        <AnalyticsFilters
          interns={analytics?.interns || []}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          onRefresh={handleRefresh}
          loading={loading}
        />

        {loading ? (
          <WorkforceSkeleton />
        ) : error || !analytics ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Unable to Load Analytics
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {error || "No analytics data returned from the server."}
              </p>
              <div className="mt-4">
                <Button variant="primary" size="small" onClick={handleRefresh}>
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <>
            {/* Overview KPI Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard
                title="Total Interns"
                value={overview.totalInterns}
                icon={<FaUsers size={17} />}
                accent="violet"
                trend={{
                  value: `${overview.activeInternsWithTasks} with tasks`,
                  direction: "neutral",
                }}
              />
              <StatCard
                title="Total Tasks"
                value={overview.totalTasks}
                icon={<FaTasks size={17} />}
                accent="brand"
                trend={{
                  value: `${overview.completedTasks} done`,
                  direction: "neutral",
                }}
              />
              <StatCard
                title="Completion Rate"
                value={
                  overview.taskCompletionRate !== null
                    ? `${overview.taskCompletionRate}%`
                    : "N/A"
                }
                icon={<FaCheckCircle size={17} />}
                accent="success"
                trend={{
                  value: `${overview.pendingTasks} pending`,
                  direction:
                    overview.taskCompletionRate !== null &&
                    overview.taskCompletionRate >= 70
                      ? "up"
                      : "neutral",
                }}
              />
              <StatCard
                title="Attendance Rate"
                value={
                  overview.attendanceRate !== null
                    ? `${overview.attendanceRate}%`
                    : "N/A"
                }
                icon={<FaCalendarCheck size={17} />}
                accent="info"
                trend={{
                  value: `${overview.totalAttendanceRecords} logs`,
                  direction:
                    overview.attendanceRate !== null &&
                    overview.attendanceRate >= 75
                      ? "up"
                      : "neutral",
                }}
              />
              <StatCard
                title="Intern Reports"
                value={overview.totalInternReports}
                icon={<FaFileAlt size={17} />}
                accent="violet"
                trend={{
                  value: `${analytics.reportsByWeek.length} weeks`,
                  direction: "neutral",
                }}
              />
              <StatCard
                title="Avg Rating"
                value={
                  overview.averageFeedbackRating !== null
                    ? `${overview.averageFeedbackRating}/5`
                    : "N/A"
                }
                icon={<FaStar size={17} />}
                accent="warning"
                trend={{
                  value: `${overview.totalFeedbacks} reviews`,
                  direction: "neutral",
                }}
              />
            </div>

            {/* Task Status & Priority Charts */}
            <TaskAnalyticsCharts
              tasksByStatus={analytics.tasksByStatus}
              tasksByPriority={analytics.tasksByPriority}
              totalTasks={overview.totalTasks}
            />

            {/* Attendance Trend & Breakdown */}
            <AttendanceAnalyticsCharts
              attendanceTrend={analytics.attendanceTrend}
              attendanceByStatus={analytics.attendanceByStatus}
              totalRecords={overview.totalAttendanceRecords}
            />

            {/* Weekly Reports & All-Mentor Feedback Rating Distribution */}
            <ReportFeedbackCharts
              reportsByWeek={analytics.reportsByWeek}
              feedbackRatingDistribution={analytics.feedbackRatingDistribution}
              totalFeedbacks={overview.totalFeedbacks}
              averageFeedbackRating={overview.averageFeedbackRating}
            />

            {/* Intern-Wise Comparison Chart & Table */}
            <InternComparisonSection
              internComparison={analytics.internComparison}
            />

            {/* Metric Definitions & Data Scope */}
            <Card
              title="Metric Definitions & Data Scope"
              description="How each indicator is calculated from live PostgreSQL records"
            >
              <div className="grid grid-cols-1 gap-4 text-xs leading-relaxed text-[var(--text-secondary)] md:grid-cols-2">
                <ul className="space-y-2">
                  <li>
                    <span className="font-semibold text-[var(--text-primary)]">
                      Task Completion Rate:
                    </span>{" "}
                    Completed tasks ÷ total tasks assigned via{" "}
                    <code className="font-mono">tasks.assigned_to</code>{" "}
                    (filtered by{" "}
                    <code className="font-mono">tasks.created_at</code>). Shows{" "}
                    <code className="font-mono">N/A</code> when 0 tasks exist.
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--text-primary)]">
                      Intern Attendance Rate:
                    </span>{" "}
                    <code className="font-mono">Present</code> records ÷ total
                    attendance logs strictly for users with{" "}
                    <code className="font-mono">role = Intern</code> (filtered by{" "}
                    <code className="font-mono">attendance_date</code>).
                  </li>
                </ul>
                <ul className="space-y-2">
                  <li>
                    <span className="font-semibold text-[var(--text-primary)]">
                      Weekly Report Activity:
                    </span>{" "}
                    Counts only reports authored by Interns (Mentor-authored
                    reports are excluded), filtered by{" "}
                    <code className="font-mono">
                      COALESCE(submission_date, created_at)
                    </code>
                    .
                  </li>
                  <li className="flex items-start gap-2">
                    <FaInfoCircle className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
                    <span>
                      Department, skills, and working hours are omitted because
                      those columns are unpopulated or missing across intern
                      records in the current database.
                    </span>
                  </li>
                </ul>
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default WorkforceAnalytics;
