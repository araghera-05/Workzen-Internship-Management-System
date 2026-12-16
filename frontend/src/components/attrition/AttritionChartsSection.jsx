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
import { FaBuilding, FaChartPie } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Descriptive attrition charts rendered dynamically based on available dataset columns.
 */
function AttritionChartsSection({ analytics }) {
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  const {
    overview,
    byDepartment = [],
    byJobRole = [],
    byAgeBand = [],
    byExperienceBand = [],
    byJobSatisfaction = [],
    byWorkLifeBalance = [],
  } = analytics;

  const pieData = [
    { name: "Stayed (No)", value: overview.employeesStayed, color: "#22C55E" },
    { name: "Left (Yes)", value: overview.employeesLeft, color: "#EF4444" },
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Overall Attrition Donut + Department Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <ChartCard
            title="Attrition Distribution"
            description="Share of employees who left (Yes) vs stayed (No)"
            isEmpty={overview.totalEmployees === 0}
            emptyIcon={<FaChartPie size={20} />}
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
            title="Department-Wise Attrition"
            description="Stayed vs Left employee counts across uploaded departments"
            isEmpty={byDepartment.length === 0}
            emptyIcon={<FaBuilding size={20} />}
            height={280}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byDepartment}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridStroke}
                  vertical={false}
                />
                <XAxis
                  dataKey="department"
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
                <Bar dataKey="stayed" name="Stayed" stackId="d" fill="#22C55E" />
                <Bar
                  dataKey="left"
                  name="Left"
                  stackId="d"
                  fill="#EF4444"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* Optional Row 2: Job Role Distribution */}
      {byJobRole.length > 0 && (
        <ChartCard
          title="Job Role Distribution & Attrition"
          description="Employee count by Job Role split by Stayed vs Left"
          height={290}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={byJobRole}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="jobRole"
                tick={{ fill: tickColor, fontSize: 11 }}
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
              <Bar dataKey="stayed" name="Stayed" stackId="r" fill="#3B82F6" />
              <Bar
                dataKey="left"
                name="Left"
                stackId="r"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Optional Row 3: Age Band & Experience Band */}
      {(byAgeBand.length > 0 || byExperienceBand.length > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {byAgeBand.length > 0 && (
            <ChartCard
              title="Attrition by Age Band"
              description="Attrition rate (%) across non-null Age cohorts"
              height={260}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byAgeBand}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="band"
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
                    formatter={(val) => [`${val}%`, "Attrition Rate"]}
                    contentStyle={tooltipStyle}
                    itemStyle={tooltipItemStyle}
                    cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
                  />
                  <Bar
                    dataKey="attritionRate"
                    name="Attrition Rate %"
                    fill="#6366F1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {byExperienceBand.length > 0 && (
            <ChartCard
              title="Attrition by Tenure / Experience"
              description="Attrition rate (%) across YearsAtCompany / Experience bands"
              height={260}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byExperienceBand}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="band"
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
                    formatter={(val) => [`${val}%`, "Attrition Rate"]}
                    contentStyle={tooltipStyle}
                    itemStyle={tooltipItemStyle}
                    cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
                  />
                  <Bar
                    dataKey="attritionRate"
                    name="Attrition Rate %"
                    fill="#0284C7"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>
      )}

      {/* Optional Row 4: Job Satisfaction & Work-Life Balance */}
      {(byJobSatisfaction.length > 0 || byWorkLifeBalance.length > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {byJobSatisfaction.length > 0 && (
            <ChartCard
              title="Job Satisfaction vs Attrition Rate"
              description="Attrition rate (%) grouped by reported JobSatisfaction level"
              height={260}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byJobSatisfaction}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="level"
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
                    formatter={(val) => [`${val}%`, "Attrition Rate"]}
                    contentStyle={tooltipStyle}
                    itemStyle={tooltipItemStyle}
                    cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
                  />
                  <Bar
                    dataKey="attritionRate"
                    name="Attrition Rate %"
                    fill="#8B5CF6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}

          {byWorkLifeBalance.length > 0 && (
            <ChartCard
              title="Work-Life Balance vs Attrition Rate"
              description="Attrition rate (%) grouped by reported WorkLifeBalance level"
              height={260}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byWorkLifeBalance}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="level"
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
                    formatter={(val) => [`${val}%`, "Attrition Rate"]}
                    contentStyle={tooltipStyle}
                    itemStyle={tooltipItemStyle}
                    cursor={{ fill: "var(--bg-surface-subtle)", opacity: 0.5 }}
                  />
                  <Bar
                    dataKey="attritionRate"
                    name="Attrition Rate %"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          )}
        </div>
      )}
    </div>
  );
}

export default AttritionChartsSection;
