function ReportRow({
  report,
  deleteReport,
  editReport,
}) {
  const role =
    JSON.parse(
      localStorage.getItem("user")
    )?.role;

  const handleDelete = () => {
    if (
      window.confirm(
        `Delete "${report.title}" ?`
      )
    ) {
      deleteReport(report.id);
    }
  };

  return (
    <tr className="border-b hover:bg-blue-50 transition-all duration-200">

      <td className="px-8 py-5 font-medium text-gray-800">
        {report.title}
      </td>

      <td className="px-8 py-5">

        <span
          className="
          bg-blue-100
          text-blue-700
          px-4
          py-2
          rounded-full
          text-xs
          font-semibold
          "
        >
          {report.week}
        </span>

      </td>

      <td className="px-8 py-5 max-w-xs truncate text-gray-700">
        {
          report.description
            ?.split("Next Week Plans:")[0]
            ?.replace(
              "Completed Tasks:",
              ""
            )
            ?.trim()
        }
      </td>

      <td className="px-8 py-5 max-w-xs truncate text-gray-700">
        {
          report.description
            ?.split("Next Week Plans:")[1]
            ?.trim()
        }
      </td>

      <td className="px-8 py-5 text-gray-700">
        {
  report.submission_date
    ? new Date(
        report.submission_date
      ).toLocaleDateString("en-GB")
    : "-"
}
      </td>

      <td className="px-8 py-5">

        {role === "Intern" && (
          <div className="flex gap-3">

            <button
              onClick={() =>
                editReport(report)
              }
              className="
                bg-blue-500
                hover:bg-blue-600
                text-white
                px-4
                py-2
                rounded-xl
                text-sm
                font-medium
                transition
              "
            >
              Edit
            </button>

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

          </div>
        )}

      </td>

    </tr>
  );
}

export default ReportRow;