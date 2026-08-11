function AttendanceRow({
  record,
  deleteAttendance,
}) {
  const role =
    localStorage.getItem("role");

  const handleDelete = () => {
    const confirmDelete =
      window.confirm(
        "Delete attendance record?"
      );

    if (!confirmDelete) return;

    deleteAttendance(record.id);
  };

  const getStatusColor = () => {
    switch (record.status) {
      case "Present":
        return "bg-green-100 text-green-700";

      case "Absent":
        return "bg-red-100 text-red-700";

      case "Half Day":
        return "bg-yellow-100 text-yellow-700";

      case "Leave":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <tr className="border-b hover:bg-blue-50 transition-all duration-200">

      {role === "Mentor" && (
        <td className="px-8 py-5 font-medium text-gray-800">
          {record.full_name || "-"}
        </td>
      )}

      <td className="px-8 py-5 text-gray-700">
        {new Date(
          record.attendance_date
        ).toLocaleDateString()}
      </td>

      <td className="px-8 py-5 text-gray-700">
        {record.check_in || "-"}
      </td>

      <td className="px-8 py-5 text-gray-700">
        {record.check_out || "-"}
      </td>

      <td className="px-8 py-5">
        <span
          className={`px-4 py-2 rounded-full text-xs font-semibold ${getStatusColor()}`}
        >
          {record.status}
        </span>
      </td>

      {role === "Mentor" && (
        <td className="px-8 py-5">
          <button
            onClick={handleDelete}
            className="
              bg-red-500
              hover:bg-red-600
              text-white
              px-4
              py-2
              rounded-xl
              text-sm
              font-medium
              transition
            "
          >
            Delete
          </button>
        </td>
      )}

    </tr>
  );
}

export default AttendanceRow;