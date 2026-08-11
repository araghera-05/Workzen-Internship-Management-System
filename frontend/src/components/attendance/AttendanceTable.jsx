import AttendanceRow from "./AttendanceRow";

function AttendanceTable({
  attendance,
  deleteAttendance,
}) {
  const role =
    localStorage.getItem("role");

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">

      <div className="px-8 py-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
        <h2 className="text-2xl font-bold text-gray-800">
          Attendance Records
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Track daily attendance and work hours
        </p>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>
            <tr className="bg-gray-50">

              {role === "Mentor" && (
                <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Intern
                </th>
              )}

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                Date
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                Check In
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                Check Out
              </th>

              <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>

              {role === "Mentor" && (
                <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody>

            {attendance.length === 0 ? (
              <tr>
                <td
                  colSpan={role === "Mentor" ? 6 : 5}
                  className="text-center py-16"
                >
                  <div className="flex flex-col items-center">
                    <div className="text-5xl mb-3">
                      📅
                    </div>

                    <h3 className="text-lg font-semibold text-gray-700">
                      No Attendance Records
                    </h3>

                    <p className="text-gray-500 mt-1">
                      Attendance data will appear here
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              attendance.map((record) => (
                <AttendanceRow
                  key={record.id}
                  record={record}
                  deleteAttendance={
                    deleteAttendance
                  }
                />
              ))
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AttendanceTable;