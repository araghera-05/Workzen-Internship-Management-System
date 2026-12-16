import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FaCalendarAlt, FaCalendarCheck } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

const ATTENDANCE_COLORS = {
  Present: "#22C55E",
  "Half Day": "#F59E0B",
  Leave: "#3B82F6",
  Absent: "#EF4444",
};

/**
 * Displays Intern Attendance Trend by date and Attendance Status Breakdown Donut.
 */
function AttendanceAnalyticsCharts({
  attendanceTrend = [],
  attendanceByStatus = [],
  totalRecords = 0,
}) {
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  const trendData = attendanceTrend.map((row) => ({
    ...row,
    dateLabel: new Date(`${row.date}T00:00:00`).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
  }));

  const pieData = attendanceByStatus
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: item.status,
      value: item.count,
      color: ATTENDANCE_COLORS[item.status] || "#64748B",
    }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-7">
        <ChartCard
          title="Intern Attendance Trend"
          description="Chronological daily attendance counts for users with role = Intern"
          isEmpty={trendData.length === 0}
          emptyIcon={<FaCalendarAlt size={20} />}
          emptyTitle="No attendance trend data"
          emptyDescription="No intern attendance logs match the selected filters."
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={trendData}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="dateLabel"
                tick={{ fill: tickColor, fontSize: 12 }}
                axisLine={{ stroke: gridStroke }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: tickColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={tooltipItemStyle}
                cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", color: legendColor }}
              />
              <Bar dataKey="present" name="Present" stackId="a" fill="#22C55E" />
              <Bar
                dataKey="halfDay"
                name="Half Day"
                stackId="a"
                fill="#F59E0B"
              />
              <Bar dataKey="leave" name="Leave" stackId="a" fill="#3B82F6" />
              <Bar
                dataKey="absent"
                name="Absent"
                stackId="a"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <ChartCard
          title="Attendance Status Breakdown"
          description="Distribution across Present, Half Day, Leave, and Absent"
          isEmpty={totalRecords === 0}
          emptyIcon={<FaCalendarCheck size={20} />}
          emptyTitle="No attendance logs"
          emptyDescription="Attendance breakdown will appear once logs exist."
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={56}
                outerRadius={90}
                paddingAngle={3}
                stroke="none"
              >
                {pieData.map((entry) => (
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
                wrapperStyle={{ fontSize: "12px", color: legendColor }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

export default AttendanceAnalyticsCharts;
