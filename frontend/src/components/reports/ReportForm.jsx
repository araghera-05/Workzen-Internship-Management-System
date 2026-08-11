import { useState, useEffect } from "react";

function ReportForm({ addReport, editingReport }) {
  const [report, setReport] = useState({
    title: "",
    week: "",
    completedTasks: "",
    nextWeekPlans: "",
    submission_date: "",
  });

  useEffect(() => {

  if (editingReport) {

    const description =
      editingReport.description || "";

    const completedTasks =
      description
        .split("Next Week Plans:")[0]
        ?.replace(
          "Completed Tasks:",
          ""
        )
        ?.trim() || "";

    const nextWeekPlans =
      description
        .split("Next Week Plans:")[1]
        ?.trim() || "";

    setReport({
      title:
        editingReport.title || "",
      week:
  editingReport.week
    ?.replace("Week ", "")
    ?.trim() || "",
      completedTasks,
      nextWeekPlans,
      submission_date:
        editingReport.submission_date
          ?.split("T")[0] || "",
    });

  }

}, [editingReport]);

  const handleChange = (e) => {
    setReport({
      ...report,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await addReport({
      week: `Week ${report.week}`,
      title: report.title,
      description:
        `Completed Tasks:\n${report.completedTasks}\n\nNext Week Plans:\n${report.nextWeekPlans}`,
    });

    setReport({
      title: "",
      week: "",
      completedTasks: "",
      nextWeekPlans: "",
    });
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow mb-6">
      <h2 className="text-xl font-semibold mb-4">
        Weekly Report Submission
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          type="text"
          name="title"
          placeholder="Report Title"
          value={report.title}
          onChange={handleChange}
          className="border p-3 rounded-xl"
          required
        />

        <input
          type="number"
          name="week"
          placeholder="Week Number"
          value={report.week}
          onChange={handleChange}
          className="border p-3 rounded-xl"
          required
        />

        <textarea
          name="completedTasks"
          placeholder="Completed Tasks"
          value={report.completedTasks}
          onChange={handleChange}
          className="border p-3 rounded-lg md:col-span-2"
        />

        <textarea
          name="nextWeekPlans"
          placeholder="Next Week Plans"
          value={report.nextWeekPlans}
          onChange={handleChange}
          className="border p-3 rounded-lg md:col-span-2"
        />

        <button
  type="submit"
  className="
    md:col-span-2
    w-full
    bg-blue-600
    hover:bg-blue-700
    text-white
    py-4
    rounded-xl
    font-semibold
    text-lg
    shadow-md
    hover:shadow-lg
    transition-all
    duration-300
  "
>
  {editingReport
    ? "Update Report"
    : "Submit Report"}
</button>
      </form>
    </div>
  );
}

export default ReportForm;