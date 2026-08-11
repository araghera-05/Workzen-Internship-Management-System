import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/dashboard/StatCard";
import PerformanceSummary from "../components/dashboard/PerformanceSummary";
import DashboardChart from "../components/dashboard/DashboardChart";

import { getDashboardStats } from "../services/authService";

function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data =
        await getDashboardStats();

      setStats(data);
    } catch (error) {
      console.log(error);
    }
  };

  if (!stats)
    return (
      <DashboardLayout>
        Loading...
      </DashboardLayout>
    );

  const completionPercentage =
    stats.totalTasks > 0
      ? Math.round(
          (stats.completedTasks /
            stats.totalTasks) *
            100
        )
      : 0;

      const role =
  JSON.parse(
    localStorage.getItem("user")
  )?.role;

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
        Dashboard
      </h1>

      <div className="bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-2xl p-6 mb-6">
  <h2 className="text-3xl font-bold">
    Welcome Back,
    {" "}
    {
      JSON.parse(
        localStorage.getItem(
          "user"
        )
      )?.full_name
    }
  </h2>

  <p className="mt-3 text-lg opacity-90">
    Manage your internship activities efficiently.
  </p>
</div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          color="#3B82F6"
        />

        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks}
          color="#22C55E"
        />

        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          color="#EF4444"
        />

        {
role === "Intern" && (
<StatCard
  title="Attendance %"
  value={`${stats.attendancePercentage}%`}
  color="#F59E0B"
/>
)
}

        <StatCard
          title="Reports Submitted"
          value={stats.reportsSubmitted}
          color="#8B5CF6"
        />

        {
role === "Mentor" && (
<StatCard
  title="Total Interns"
  value={stats.totalInterns}
  color="#9333EA"
/>
)
}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow mt-6">

        <h2 className="text-xl font-semibold mb-4">
          Internship Progress
        </h2>

        <div className="w-full bg-gray-200 rounded-full h-4">

          <div
            className="bg-blue-600 h-4 rounded-full"
            style={{
              width: `${completionPercentage}%`,
            }}
          ></div>

        </div>

        <p className="mt-3 text-gray-600">
          Internship Completion:
          {completionPercentage}%
        </p>

      </div>

      <DashboardChart
  completedTasks={
    stats.completedTasks
  }
  pendingTasks={
    stats.pendingTasks
  }
/>

      <PerformanceSummary
        totalTasks={stats.totalTasks}
        completedTasks={
          stats.completedTasks
        }
        attendancePercentage={
          stats.attendancePercentage
        }
        reportsSubmitted={
          stats.reportsSubmitted
        }
      />

    </DashboardLayout>
  );
}

export default Dashboard;