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
import { FaLayerGroup, FaTasks } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

const STATUS_COLORS = {
  Completed: "#22C55E",
  "In Progress": "#3B82F6",
  Pending: "#F59E0B",
};

/**
 * Displays Task Status Distribution Donut and Priority Breakdown BarChart
 * aggregated strictly via tasks.assigned_to.
 */
function TaskAnalyticsCharts({
  tasksByStatus = [],
  tasksByPriority = [],
  totalTasks = 0,
}) {
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  const pieData = tasksByStatus
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: item.status,
      value: item.count,
      color: STATUS_COLORS[item.status] || "#64748B",
    }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-5">
        <ChartCard
          title="Task Status Distribution"
          description="Tasks assigned to interns (tasks.assigned_to) grouped by status"
          isEmpty={totalTasks === 0}
          emptyIcon={<FaTasks size={20} />}
          emptyTitle="No task data"
          emptyDescription="No intern-assigned tasks match the selected filters."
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
                innerRadius={58}
                outerRadius={92}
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

      <div className="min-w-0 lg:col-span-7">
        <ChartCard
          title="Task Priority Breakdown"
          description="Task completion across High, Medium, and Low priority levels"
          isEmpty={tasksByPriority.length === 0}
          emptyIcon={<FaLayerGroup size={20} />}
          emptyTitle="No priority data"
          emptyDescription="Priority distribution will appear once tasks exist in range."
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={tasksByPriority}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="priority"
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
              <Bar
                dataKey="completed"
                name="Completed"
                stackId="p"
                fill="#22C55E"
              />
              <Bar
                dataKey="inProgress"
                name="In Progress"
                stackId="p"
                fill="#3B82F6"
              />
              <Bar
                dataKey="pending"
                name="Pending"
                stackId="p"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

export default TaskAnalyticsCharts;
