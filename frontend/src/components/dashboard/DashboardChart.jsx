import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { FaTasks } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Task completion distribution donut chart supporting Completed, In Progress, and Pending tasks.
 */
function DashboardChart({
  completedTasks = 0,
  inProgressTasks = 0,
  pendingTasks = 0,
}) {
  const { tooltipStyle, tooltipItemStyle, legendColor } = useChartTheme();

  const rawData = [
    { name: "Completed", value: completedTasks, color: "#22C55E" },
    { name: "In Progress", value: inProgressTasks, color: "#3B82F6" },
    { name: "Pending", value: pendingTasks, color: "#F59E0B" },
  ];

  const data = rawData.filter((item) => item.value > 0);
  const total = completedTasks + inProgressTasks + pendingTasks;

  return (
    <ChartCard
      title="Task Distribution"
      description="Breakdown of tasks by current workflow status"
      isEmpty={total === 0}
      emptyIcon={<FaTasks size={20} />}
      emptyTitle="No task data yet"
      emptyDescription="Task status distribution will appear once tasks are assigned."
      height={280}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="48%"
            innerRadius={62}
            outerRadius={96}
            paddingAngle={3}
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

export default DashboardChart;
