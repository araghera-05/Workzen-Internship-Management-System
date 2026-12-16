import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { FaCalendarAlt } from "react-icons/fa";
import { formatDisplayDate, toDateInputValue } from "../../utils/dateUtils";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Aggregates real attendance records by date (most recent 10 dates)
 * into a stacked BarChart showing Present, Half Day, Leave, and Absent counts.
 */
function AttendanceTrendChart({ attendance = [], role = "Intern" }) {
  const { gridStroke, tickColor, legendColor, tooltipStyle, tooltipItemStyle } =
    useChartTheme();

  const groupedByDate = attendance.reduce((acc, record) => {
    if (!record.attendance_date) return acc;

    const rawDate = toDateInputValue(record.attendance_date);
    if (!rawDate) return acc;
    if (!acc[rawDate]) {
      acc[rawDate] = {
        rawDate,
        dateLabel: formatDisplayDate(rawDate, {
          month: "short",
          day: "numeric",
        }),
        Present: 0,
        "Half Day": 0,
        Leave: 0,
        Absent: 0,
      };
    }

    if (record.status === "Present") acc[rawDate].Present += 1;
    else if (record.status === "Half Day") acc[rawDate]["Half Day"] += 1;
    else if (record.status === "Leave") acc[rawDate].Leave += 1;
    else if (record.status === "Absent") acc[rawDate].Absent += 1;

    return acc;
  }, {});

  const chartData = Object.values(groupedByDate)
    .sort((a, b) => a.rawDate.localeCompare(b.rawDate))
    .slice(-10);

  return (
    <ChartCard
      title="Attendance Trend"
      description={
        role === "Mentor"
          ? "Daily attendance distribution across recorded dates"
          : "Your attendance history across recent recorded dates"
      }
      isEmpty={chartData.length === 0}
      emptyIcon={<FaCalendarAlt size={20} />}
      emptyTitle="No attendance history"
      emptyDescription="Historical attendance trends will appear once records are logged."
      height={280}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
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
          <Bar dataKey="Present" stackId="a" fill="#22C55E" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Half Day" stackId="a" fill="#F59E0B" />
          <Bar dataKey="Leave" stackId="a" fill="#3B82F6" />
          <Bar dataKey="Absent" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export default AttendanceTrendChart;
