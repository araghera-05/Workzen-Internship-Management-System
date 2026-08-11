function RecentReports({ reports }) {

  const recentReports = [...reports]
    .reverse()
    .slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-xl shadow">

      <h2 className="text-xl font-semibold mb-4">
        Recent Reports
      </h2>

      {recentReports.length === 0 ? (
        <p className="text-gray-500">
          No Reports Submitted
        </p>
      ) : (
        <div className="space-y-3">

          {recentReports.map((report, index) => (
            <div
              key={index}
              className="border-b pb-2"
            >
              <p className="font-medium">
                {report.title}
              </p>

              <span className="text-gray-500 text-sm">
                {report.week}
              </span>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default RecentReports;