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
import { FaFileAlt, FaStar } from "react-icons/fa";
import ChartCard from "../charts/ChartCard";
import { useChartTheme } from "../../hooks/useChartTheme";

/**
 * Displays Intern-only Weekly Report Submission Activity and All-Mentor Feedback Rating Distribution.
 */
function ReportFeedbackCharts({
  reportsByWeek = [],
  feedbackRatingDistribution = [],
  totalFeedbacks = 0,
  averageFeedbackRating = null,
}) {
  const {
    gridStroke,
    tickColor,
    legendColor,
    tooltipStyle,
    tooltipItemStyle,
  } = useChartTheme();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-6">
        <ChartCard
          title="Weekly Report Submission Activity"
          description="Reports authored by Interns only (Mentor-authored reports excluded)"
          isEmpty={reportsByWeek.length === 0}
          emptyIcon={<FaFileAlt size={20} />}
          emptyTitle="No intern weekly reports"
          emptyDescription="No intern-authored weekly reports match the selected filters."
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={reportsByWeek}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="week"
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
                dataKey="reportCount"
                name="Reports Submitted"
                fill="#8B5CF6"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="uniqueInterns"
                name="Unique Interns"
                fill="#0284C7"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="min-w-0 lg:col-span-6">
        <ChartCard
          title="Feedback Rating Distribution"
          description={
            averageFeedbackRating !== null
              ? `Evaluations across all Mentors (${totalFeedbacks} total, avg ${averageFeedbackRating}/5)`
              : "Mentor-to-intern star rating distribution (1–5 scale)"
          }
          isEmpty={totalFeedbacks === 0}
          emptyIcon={<FaStar size={20} />}
          emptyTitle="No feedback evaluations"
          emptyDescription="No mentor-to-intern feedback records match the selected filters."
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={feedbackRatingDistribution}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridStroke}
                vertical={false}
              />
              <XAxis
                dataKey="label"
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
                dataKey="count"
                name="Feedback Count"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
                barSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

export default ReportFeedbackCharts;
