import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCalendarCheck,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaSyncAlt,
  FaTasks,
  FaUsers,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Badge,
  Button,
  Card,
  PageHeader,
  StatCard,
} from "../components/ui";
import DashboardChart from "../components/dashboard/DashboardChart";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import AttendanceTrendChart from "../components/dashboard/AttendanceTrendChart";
import PerformanceSummary from "../components/dashboard/PerformanceSummary";
import RecentTasks from "../components/dashboard/RecentTasks";
import RecentReports from "../components/dashboard/RecentReports";
import RecentAttendance from "../components/dashboard/RecentAttendance";
import RecentFeedbacks from "../components/dashboard/RecentFeedbacks";
import InternOverviewTable from "../components/dashboard/InternOverviewTable";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import {
  getAttendance,
  getDashboardStats,
  getFeedbacks,
  getInterns,
  getProgress,
  getReports,
  getTasks,
} from "../services/authService";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const loadDashboardPayload = async (role) => {
  const requests = [
    getDashboardStats(),
    getTasks(),
    getAttendance(),
    getReports(),
    getFeedbacks(),
    role === "Mentor" ? getInterns() : getProgress(),
  ];

  const [
    statsRes,
    tasksRes,
    attendanceRes,
    reportsRes,
    feedbacksRes,
    roleSpecificRes,
  ] = await Promise.allSettled(requests);

  if (statsRes.status === "rejected") {
    throw statsRes.reason;
  }

  return {
    stats: statsRes.value,
    tasks:
      tasksRes.status === "fulfilled" && Array.isArray(tasksRes.value)
        ? tasksRes.value
        : [],
    attendance:
      attendanceRes.status === "fulfilled" && Array.isArray(attendanceRes.value)
        ? attendanceRes.value
        : [],
    reports:
      reportsRes.status === "fulfilled" && Array.isArray(reportsRes.value)
        ? reportsRes.value
        : [],
    feedbacks:
      feedbacksRes.status === "fulfilled" && Array.isArray(feedbacksRes.value)
        ? feedbacksRes.value
        : [],
    interns:
      role === "Mentor" &&
      roleSpecificRes.status === "fulfilled" &&
      Array.isArray(roleSpecificRes.value)
        ? roleSpecificRes.value
        : [],
    progress:
      role !== "Mentor" && roleSpecificRes.status === "fulfilled"
        ? roleSpecificRes.value
        : null,
  };
};

function Dashboard() {
  const user = readStoredUser();
  const role = localStorage.getItem("role") || user?.role || "Intern";

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [reports, setReports] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [interns, setInterns] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    loadDashboardPayload(role)
      .then((payload) => {
        if (isCancelled) return;
        setStats(payload.stats);
        setTasks(payload.tasks);
        setAttendance(payload.attendance);
        setReports(payload.reports);
        setFeedbacks(payload.feedbacks);
        setInterns(payload.interns);
        setProgress(payload.progress);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message ||
            "Unable to load dashboard metrics. Please check your connection and try again."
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
  }, [role, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (loading) {
    return (
      <DashboardLayout>
        <DashboardSkeleton />
      </DashboardLayout>
    );
  }

  if (error || !stats) {
    return (
      <DashboardLayout>
        <PageHeader
          title={`Welcome back, ${user?.full_name || "User"}`}
          description={todayFormatted}
        />
        <Card className="py-10 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
              <FaExclamationTriangle size={20} />
            </div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Dashboard Unavailable
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {error || "No dashboard data was returned from the server."}
            </p>
            <div className="mt-5">
              <Button variant="primary" onClick={handleRetry}>
                <FaSyncAlt size={13} />
                <span>Retry</span>
              </Button>
            </div>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  // Real derived breakdowns from GET /api/tasks and GET /api/attendance
  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const activeTasksCount =
    tasks.length > 0
      ? tasks.filter((task) => task.status !== "Completed").length
      : stats.pendingTasks ?? 0;

  const mentorPresentCount = attendance.filter(
    (record) => record.status === "Present"
  ).length;

  const mentorAverageAttendance =
    attendance.length > 0
      ? Math.round((mentorPresentCount / attendance.length) * 100)
      : null;

  const effectiveAttendancePct =
    role === "Mentor"
      ? mentorAverageAttendance
      : stats.attendancePercentage ?? progress?.attendancePercentage ?? 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <PageHeader
          title={`Welcome back, ${user?.full_name || "User"}`}
          description={`${
            role === "Mentor"
              ? "Monitor intern task progress, attendance logs, and evaluations."
              : "Track your assigned tasks, attendance rate, weekly reports, and mentor feedback."
          } • ${todayFormatted}`}
          actions={
            <>
              <Badge
                variant={role === "Mentor" ? "violet" : "success"}
                size="medium"
                dot
              >
                {role}
              </Badge>
              <Link to={role === "Mentor" ? "/tasks" : "/reports"}>
                <Button variant="primary" size="small">
                  {role === "Mentor" ? "Manage Tasks" : "Weekly Reports"}
                </Button>
              </Link>
              <Link to="/progress">
                <Button variant="outline" size="small">
                  View Progress
                </Button>
              </Link>
            </>
          }
        />

        {/* Role-specific KPI Row */}
        {role === "Intern" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Assigned Tasks"
              value={stats.totalTasks ?? 0}
              icon={<FaTasks size={18} />}
              accent="brand"
              trend={{
                value: `${stats.reportsSubmitted ?? 0} reports`,
                direction: "neutral",
                label: "submitted",
              }}
            />
            <StatCard
              title="Completed Tasks"
              value={stats.completedTasks ?? 0}
              icon={<FaCheckCircle size={18} />}
              accent="success"
              trend={
                stats.totalTasks > 0
                  ? {
                      value: `${Math.round(
                        (stats.completedTasks / stats.totalTasks) * 100
                      )}%`,
                      direction: "up",
                      label: "completion rate",
                    }
                  : null
              }
            />
            <StatCard
              title="Pending Tasks"
              value={stats.pendingTasks ?? 0}
              icon={<FaClock size={18} />}
              accent="warning"
              trend={
                inProgressTasks > 0
                  ? {
                      value: `${inProgressTasks} in progress`,
                      direction: "neutral",
                    }
                  : null
              }
            />
            <StatCard
              title="Attendance Percentage"
              value={`${effectiveAttendancePct}%`}
              icon={<FaCalendarCheck size={18} />}
              accent="info"
              trend={{
                value: `${attendance.length} logs`,
                direction:
                  effectiveAttendancePct >= 75 ? "up" : "neutral",
                label: "recorded",
              }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Interns"
              value={stats.totalInterns ?? 0}
              icon={<FaUsers size={18} />}
              accent="violet"
              trend={{
                value: `${stats.reportsSubmitted ?? 0} reports`,
                direction: "neutral",
                label: "in system",
              }}
            />
            <StatCard
              title="Active Tasks"
              value={activeTasksCount}
              icon={<FaClock size={18} />}
              accent="warning"
              trend={{
                value: `${stats.totalTasks ?? 0} total`,
                direction: "neutral",
                label: `${inProgressTasks} in progress`,
              }}
            />
            <StatCard
              title="Completed Tasks"
              value={stats.completedTasks ?? 0}
              icon={<FaCheckCircle size={18} />}
              accent="success"
              trend={
                stats.totalTasks > 0
                  ? {
                      value: `${Math.round(
                        (stats.completedTasks / stats.totalTasks) * 100
                      )}%`,
                      direction: "up",
                      label: "of all tasks",
                    }
                  : null
              }
            />
            <StatCard
              title="Average Attendance"
              value={
                mentorAverageAttendance !== null
                  ? `${mentorAverageAttendance}%`
                  : "N/A"
              }
              icon={<FaCalendarCheck size={18} />}
              accent="info"
              trend={{
                value: `${attendance.length} records`,
                direction:
                  mentorAverageAttendance !== null &&
                  mentorAverageAttendance >= 75
                    ? "up"
                    : "neutral",
                label:
                  attendance.length > 0 ? "Present rate" : "No logs yet",
              }}
            />
          </div>
        )}

        {/* Primary Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <DashboardChart
              completedTasks={stats.completedTasks ?? 0}
              inProgressTasks={inProgressTasks}
              pendingTasks={stats.pendingTasks ?? 0}
            />
          </div>
          <div className="min-w-0 lg:col-span-7">
            <AttendanceTrendChart attendance={attendance} role={role} />
          </div>
        </div>

        {/* Performance Summary & Attendance Breakdown Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <PerformanceSummary
              role={role}
              totalTasks={stats.totalTasks ?? 0}
              completedTasks={stats.completedTasks ?? 0}
              attendancePercentage={effectiveAttendancePct}
              reportsSubmitted={stats.reportsSubmitted ?? 0}
              internshipStatus={progress?.internshipStatus || null}
              totalInterns={stats.totalInterns ?? null}
            />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <AttendanceChart attendance={attendance} />
          </div>
        </div>

        {/* Mentor Intern Overview Table */}
        {role === "Mentor" && (
          <InternOverviewTable
            interns={interns}
            tasks={tasks}
            attendance={attendance}
            feedbacks={feedbacks}
          />
        )}

        {/* Recent Activities Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecentTasks tasks={tasks} role={role} />
          <RecentReports reports={reports} role={role} />
          <RecentAttendance attendance={attendance} role={role} />
          <RecentFeedbacks feedbacks={feedbacks} role={role} />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
