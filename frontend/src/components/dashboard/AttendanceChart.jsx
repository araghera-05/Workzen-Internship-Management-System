import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { FaCalendarCheck } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Attendance status breakdown donut chart (Present, Half Day, Leave, Absent).
 */
function AttendanceChart({ attendance = [] }) {
  const { tooltipStyle, tooltipItemStyle, legendColor } = useChartTheme();

  const present = attendance.filter((item) => item.status === "Present").length;
  const halfDay = attendance.filter((item) => item.status === "Half Day").length;
  const leave = attendance.filter((item) => item.status === "Leave").length;
  const absent = attendance.filter((item) => item.status === "Absent").length;

  const data = [
    { name: "Present", value: present, color: "#22C55E" },
    { name: "Half Day", value: halfDay, color: "#F59E0B" },
    { name: "Leave", value: leave, color: "#3B82F6" },
    { name: "Absent", value: absent, color: "#EF4444" },
  ].filter((item) => item.value > 0);

  return (
    <ChartCard
      title="Attendance Overview"
      description="Recorded attendance status distribution"
      isEmpty={attendance.length === 0}
      emptyIcon={<FaCalendarCheck size={20} />}
      emptyTitle="No attendance records"
      emptyDescription="Attendance breakdown will appear once records are logged."
      height={280}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="48%"
            innerRadius={56}
            outerRadius={92}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((entry) => (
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
  );
}

export default AttendanceChart;
