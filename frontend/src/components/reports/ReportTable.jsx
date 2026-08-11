import ReportRow from "./ReportRow";

function ReportTable({
  reports,
  deleteReport,
  editReport,
}) {

  const role =
  JSON.parse(
    localStorage.getItem("user")
  )?.role;
  
  return (    
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">

      <div className="px-8 py-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <h2 className="text-2xl font-bold text-gray-800">
          Submitted Reports
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Weekly progress reports submitted by interns
        </p>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>
            <tr className="bg-gray-50">

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Title
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Week
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Completed Tasks
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Next Week Plans
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
                Date
              </th>

              {role === "Intern" && (
  <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase">
    Actions
  </th>
)}

            </tr>
          </thead>

          <tbody>

            {reports.length === 0 ? (
              <tr>
                <td
                  colSpan={role === "Intern" ? 6 : 5}
                  className="text-center py-16"
                >
                  <div className="flex flex-col items-center">

                    <div className="text-5xl mb-3">
                      📄
                    </div>

                    <h3 className="text-lg font-semibold text-gray-700">
                      No Reports Submitted
                    </h3>

                    <p className="text-gray-500">
                      Weekly reports will appear here
                    </p>

                  </div>
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <ReportRow
                  key={report.id}
                  report={report}
                  deleteReport={deleteReport}
                  editReport={editReport}
                />
              ))
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default ReportTable;