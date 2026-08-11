function PerformanceSummary({
  totalTasks,
  completedTasks,
  attendancePercentage,
  reportsSubmitted,
}) {

  const completionRate =
    totalTasks > 0
      ? Math.round(
          (completedTasks / totalTasks) * 100
        )
      : 0;

  let grade = "C";

  if (
    completionRate >= 80 &&
    attendancePercentage >= 90
  ) {
    grade = "A";
  } else if (
    completionRate >= 60 &&
    attendancePercentage >= 75
  ) {
    grade = "B";
  }

  return (
  <div className="bg-white p-6 rounded-2xl shadow-lg mt-6">

    <h2 className="text-xl font-semibold mb-6">
      Performance Summary
    </h2>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

      <div className="bg-blue-50 rounded-xl p-4">
        <p className="text-gray-500 text-sm">
          Task Completion
        </p>

        <p className="text-2xl font-bold text-blue-600">
          {completionRate}%
        </p>
      </div>

      <div className="bg-green-50 rounded-xl p-4">
        <p className="text-gray-500 text-sm">
          Attendance
        </p>

        <p className="text-2xl font-bold text-green-600">
          {attendancePercentage}%
        </p>
      </div>

      <div className="bg-purple-50 rounded-xl p-4">
        <p className="text-gray-500 text-sm">
          Reports
        </p>

        <p className="text-2xl font-bold text-purple-600">
          {reportsSubmitted}
        </p>
      </div>

      <div className="bg-yellow-50 rounded-xl p-4">
        <p className="text-gray-500 text-sm">
          Grade
        </p>

        <p
          className={`text-2xl font-bold ${
            grade === "A"
              ? "text-green-600"
              : grade === "B"
              ? "text-yellow-600"
              : "text-red-600"
          }`}
        >
          {grade}
        </p>
      </div>

    </div>

  </div>
);
}

export default PerformanceSummary;