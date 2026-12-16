import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FaStar, FaUsers } from "react-icons/fa";
import { Badge, Card, EmptyState } from "../ui";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Intern-wise performance comparison chart (for interns with recorded metrics)
 * paired with a full table distinguishing missing data ("No tasks" / "No records") from 0%.
 */
function InternComparisonSection({ internComparison = [] }) {
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  // Only plot interns that have at least one task or attendance record in scope
  const chartData = internComparison
    .filter((row) => row.totalTasks > 0 || row.totalAttendance > 0)
    .map((row) => ({
      name: row.fullName,
      taskCompletionRate:
        row.taskCompletionRate !== null ? row.taskCompletionRate : 0,
      attendanceRate: row.attendanceRate !== null ? row.attendanceRate : 0,
    }));

  return (
    <div className="space-y-6">
      <ChartCard
        title="Intern Performance Comparison"
        description="Task completion % vs attendance % for interns with recorded activity in scope"
        isEmpty={chartData.length === 0}
        emptyIcon={<FaUsers size={20} />}
        emptyTitle="No intern activity to compare"
        emptyDescription="Comparison bars appear for interns who have assigned tasks or attendance records."
        height={290}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridStroke}
              vertical={false}
            />
            <XAxis
              dataKey="name"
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
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{ fontSize: "12px", color: legendColor }}
            />
            <Bar
              dataKey="taskCompletionRate"
              name="Task Completion %"
              fill="#4F46E5"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="attendanceRate"
              name="Attendance %"
              fill="#22C55E"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <Card
        title="Intern-Wise Breakdown"
        description="Complete comparison across tasks (assigned_to), attendance, weekly reports, and all-mentor feedback"
        padding="none"
      >
        {internComparison.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FaUsers size={20} />}
              title="No interns found"
              description="No interns match the current filter selection."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Intern</th>
                  <th className="px-5 py-3.5">Tasks (Done / Total)</th>
                  <th className="px-5 py-3.5">Task Completion</th>
                  <th className="px-5 py-3.5">Attendance (Present / Logs)</th>
                  <th className="px-5 py-3.5">Attendance Rate</th>
                  <th className="px-5 py-3.5">Weekly Reports</th>
                  <th className="px-5 py-3.5">Feedbacks</th>
                  <th className="px-5 py-3.5">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {internComparison.map((row) => (
                  <tr
                    key={row.internId}
                    className="hover:bg-[var(--bg-surface-subtle)]/60 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-semibold text-[var(--brand-primary)]">
                          {row.fullName?.charAt(0)?.toUpperCase() || "I"}
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {row.fullName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {row.completedTasks} / {row.totalTasks}
                    </td>

                    <td className="px-5 py-3.5">
                      {row.taskCompletionRate !== null ? (
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                            <div
                              className="h-full rounded-full bg-[var(--brand-primary)]"
                              style={{ width: `${row.taskCompletionRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                            {row.taskCompletionRate}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">
                          No tasks
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {row.presentDays} / {row.totalAttendance}
                    </td>

                    <td className="px-5 py-3.5">
                      {row.attendanceRate !== null ? (
                        <Badge
                          variant={
                            row.attendanceRate >= 75 ? "success" : "warning"
                          }
                        >
                          <span className="tabular-nums">
                            {row.attendanceRate}%
                          </span>
                        </Badge>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">
                          No records
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {row.reportsSubmitted}
                    </td>

                    <td className="px-5 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {row.feedbackCount}
                    </td>

                    <td className="px-5 py-3.5">
                      {row.averageRating !== null ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                          <FaStar className="text-amber-400" size={12} />
                          {row.averageRating} / 5
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default InternComparisonSection;
