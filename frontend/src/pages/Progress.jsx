import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FaCalendarCheck,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaFileAlt,
  FaSyncAlt,
  FaTasks,
  FaUserGraduate,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  StatCard,
} from "../components/ui";
import ChartCard from "../components/charts/ChartCard";
import { useChartTheme } from "../hooks/useChartTheme";
import {
  getInternProgress,
  getInterns,
  getProgress,
} from "../services/authService";

function Progress() {
  const role = localStorage.getItem("role") || "Intern";
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  const [interns, setInterns] = useState([]);
  const [selectedIntern, setSelectedIntern] = useState("");
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Load intern list for Mentors
  useEffect(() => {
    if (role !== "Mentor") return;
    let isCancelled = false;

    getInterns()
      .then((data) => {
        if (isCancelled) return;
        setInterns(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load interns list."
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

  // Load progress for Intern (own ID) or Mentor (selected intern ID)
  useEffect(() => {
    if (role === "Mentor" && !selectedIntern) {
      return;
    }

    let isCancelled = false;
    const request =
      role === "Mentor"
        ? getInternProgress(selectedIntern)
        : getProgress();

    request
      .then((data) => {
        if (isCancelled) return;
        setProgress(data || null);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load progress metrics."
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
  }, [role, selectedIntern, reloadKey]);

  const handleSelectIntern = (event) => {
    const nextId = event.target.value;
    setSelectedIntern(nextId);
    setError("");
    if (nextId) {
      setLoading(true);
    } else {
      setProgress(null);
    }
  };

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setReloadKey((prev) => prev + 1);
  };

  const selectedInternName =
    interns.find((i) => String(i.id) === String(selectedIntern))?.full_name ||
    "";

  const totalTasks = progress?.totalTasks ?? 0;
  const completedTasks = progress?.completedTasks ?? 0;
  const remainingTasks = progress?.pendingTasks ?? 0;
  const reportsSubmitted = progress?.reportsSubmitted ?? 0;
  const attendancePct = progress?.attendancePercentage ?? 0;
  const completionPct = progress?.completionPercentage ?? 0;
  const internshipStatus = progress?.internshipStatus || "";

  const taskPieData = [
    { name: "Completed", value: completedTasks, color: "#22C55E" },
    { name: "Remaining", value: remainingTasks, color: "#F59E0B" },
  ].filter((item) => item.value > 0);

  const comparisonBarData = [
    { metric: "Task Completion", percentage: completionPct, fill: "#4F46E5" },
    { metric: "Attendance", percentage: attendancePct, fill: "#22C55E" },
  ];

  const hasComparisonData = totalTasks > 0 || attendancePct > 0;
  const hasAnyActivity =
    totalTasks > 0 || reportsSubmitted > 0 || attendancePct > 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Internship Progress"
          description={
            role === "Mentor"
              ? "Select an intern to inspect real task completion, reports, and attendance metrics."
              : "Track your task completion rate, weekly reports, and attendance performance."
          }
          actions={
            role === "Mentor" && (
              <div className="w-full sm:w-64">
                <label htmlFor="progress-intern-select" className="sr-only">
                  Select Intern
                </label>
                <select
                  id="progress-intern-select"
                  value={selectedIntern}
                  onChange={handleSelectIntern}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                >
                  <option value="">Select Intern</option>
                  {interns.map((intern) => (
                    <option key={intern.id} value={intern.id}>
                      {intern.full_name}
                    </option>
                  ))}
                </select>
              </div>
            )
          }
        />

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-32 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((key) => (
                <div
                  key={key}
                  className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                />
              ))}
            </div>
          </div>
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
                <Button variant="primary" size="small" onClick={handleRetry}>
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : role === "Mentor" && !selectedIntern ? (
          <EmptyState
            icon={<FaUserGraduate size={20} />}
            title={
              interns.length === 0
                ? "No registered interns"
                : "Select an intern to view progress"
            }
            description={
              interns.length === 0
                ? "Interns will appear in the selector once they register."
                : "Choose an intern from the dropdown above to load their task completion, reports, and attendance metrics."
            }
          />
        ) : !progress ? (
          <EmptyState
            icon={<FaChartLine size={20} />}
            title="No progress data available"
            description="Progress metrics could not be loaded for this account."
          />
        ) : (
          <>
            {/* Overall Progress Hero Card */}
            <Card
              title={
                role === "Mentor" && selectedInternName
                  ? `${selectedInternName} — Progress Overview`
                  : "Overall Progress Standing"
              }
              description="Based on tasks assigned, completed tasks, submitted reports, and attendance records."
              headerAction={
                internshipStatus && (
                  <Badge
                    variant={
                      internshipStatus === "On Track" ? "success" : "warning"
                    }
                    size="medium"
                    dot
                  >
                    {internshipStatus}
                  </Badge>
                )
              }
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Task Completion ({completedTasks} of {totalTasks} tasks)
                  </span>
                  <span className="text-base font-bold tabular-nums text-[var(--brand-primary)]">
                    {completionPct}%
                  </span>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>

                <p className="text-xs text-[var(--text-muted)]">
                  Target threshold: 70% or higher task completion is marked as{" "}
                  <span className="font-medium text-[var(--text-secondary)]">
                    On Track
                  </span>
                  .
                </p>
              </div>
            </Card>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Completed Tasks"
                value={completedTasks}
                icon={<FaCheckCircle size={18} />}
                accent="success"
                trend={{
                  value: `${completionPct}%`,
                  direction: completionPct >= 70 ? "up" : "neutral",
                  label: `of ${totalTasks} total`,
                }}
              />
              <StatCard
                title="Remaining Tasks"
                value={remainingTasks}
                icon={<FaClock size={18} />}
                accent="warning"
                trend={{
                  value: `${totalTasks} total`,
                  direction: "neutral",
                  label: "incomplete tasks",
                }}
              />
              <StatCard
                title="Reports Submitted"
                value={reportsSubmitted}
                icon={<FaFileAlt size={18} />}
                accent="violet"
              />
              <StatCard
                title="Attendance Rate"
                value={`${attendancePct}%`}
                icon={<FaCalendarCheck size={18} />}
                accent="info"
                trend={{
                  value: attendancePct >= 75 ? "Healthy" : "Low / Empty",
                  direction: attendancePct >= 75 ? "up" : "neutral",
                }}
              />
            </div>

            {!hasAnyActivity ? (
              <EmptyState
                icon={<FaChartLine size={20} />}
                title="No activity recorded yet"
                description="Charts will appear once tasks, weekly reports, or attendance records are logged."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Task Completion Donut */}
                <div className="min-w-0 lg:col-span-5">
                  <ChartCard
                    title="Task Breakdown"
                    description="Completed vs remaining tasks"
                    isEmpty={totalTasks === 0}
                    emptyIcon={<FaTasks size={20} />}
                    emptyTitle="No tasks recorded"
                    emptyDescription="Task breakdown will appear once tasks are assigned."
                    height={270}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={taskPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="48%"
                          innerRadius={58}
                          outerRadius={90}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {taskPieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={tooltipStyle}
                          itemStyle={tooltipItemStyle}
                        />
                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                          wrapperStyle={{
                            fontSize: "12px",
                            color: legendColor,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </div>

                {/* Completion vs Attendance Bar Chart */}
                <div className="min-w-0 lg:col-span-7">
                  <ChartCard
                    title="Completion vs Attendance"
                    description="Percentage comparison against the 70% completion benchmark"
                    isEmpty={!hasComparisonData}
                    emptyIcon={<FaChartLine size={20} />}
                    emptyTitle="No percentage metrics yet"
                    emptyDescription="Metrics will appear once tasks or attendance logs exist."
                    height={270}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={comparisonBarData}
                        margin={{ top: 12, right: 16, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridStroke}
                          vertical={false}
                        />
                        <XAxis
                          dataKey="metric"
                          tick={{ fill: tickColor, fontSize: 12 }}
                          axisLine={{ stroke: gridStroke }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 100]}
                          unit="%"
                          tick={{ fill: tickColor, fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          formatter={(value) => [`${value}%`, "Rate"]}
                          contentStyle={tooltipStyle}
                          itemStyle={tooltipItemStyle}
                          cursor={{
                            fill: "var(--bg-surface-subtle)",
                            opacity: 0.5,
                          }}
                        />
                        <ReferenceLine
                          y={70}
                          stroke="#F59E0B"
                          strokeDasharray="4 4"
                          label={{
                            value: "70% Target",
                            position: "insideTopRight",
                            fill: tickColor,
                            fontSize: 11,
                          }}
                        />
                        <Bar
                          dataKey="percentage"
                          radius={[6, 6, 0, 0]}
                          barSize={52}
                        >
                          {comparisonBarData.map((entry) => (
                            <Cell key={entry.metric} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Progress;
