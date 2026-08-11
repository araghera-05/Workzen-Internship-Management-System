import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import ReportForm from "../components/reports/ReportForm";
import ReportTable from "../components/reports/ReportTable";

import {
  getReports,
  addReport,
  updateReport,
  deleteReport,
} from "../services/authService";

function Reports() {
  const [reports, setReports] = useState([]);

  const [editingReport, setEditingReport] = useState(null);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [weekFilter, setWeekFilter] =
    useState("All");

  const [sortOrder, setSortOrder] =
    useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await getReports();
      setReports(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddReport =
  async (reportData) => {

    try {

      if (editingReport) {

        const updated =
          await updateReport(
            editingReport.id,
            reportData
          );

        setReports(
          reports.map((r) =>
            r.id === updated.id
              ? updated
              : r
          )
        );

        setEditingReport(
          null
        );

      } else {

        const newReport =
          await addReport(
            reportData
          );

        setReports([
          ...reports,
          newReport,
        ]);

      }

    } catch (error) {

      console.error(error);

    }
  };

  const handleDeleteReport =
    async (id) => {
      try {
        await deleteReport(id);
        fetchReports();
      } catch (error) {
        console.log(error);
      }
    };

  let filteredReports = [...reports];

  filteredReports = filteredReports.filter(
    (report) => {
      const matchesSearch =
        report.title
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      const matchesWeek =
        weekFilter === "All" ||
        report.week === weekFilter;

      return (
        matchesSearch &&
        matchesWeek
      );
    }
  );

  if (sortOrder === "Newest") {
    filteredReports.sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    );
  }

  if (sortOrder === "Oldest") {
    filteredReports.sort(
      (a, b) =>
        new Date(a.created_at) -
        new Date(b.created_at)
    );
  }

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
        Weekly Reports
      </h1>

      {JSON.parse(
  localStorage.getItem("user")
)?.role === "Intern" && (

  <ReportForm
    addReport={handleAddReport}
    editingReport={editingReport}
  />

)}

      <div className="bg-white p-4 rounded-xl shadow mb-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <input
            type="text"
            placeholder="Search Report..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }
            className="border p-3 rounded-lg"
          />

          <select
            value={weekFilter}
            onChange={(e) =>
              setWeekFilter(
                e.target.value
              )
            }
            className="border p-3 rounded-lg"
          >
            <option value="All">
              All Weeks
            </option>

            <option value="Week 1">
              Week 1
            </option>

            <option value="Week 2">
              Week 2
            </option>

            <option value="Week 3">
              Week 3
            </option>

            <option value="Week 4">
              Week 4
            </option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(
                e.target.value
              )
            }
            className="border p-3 rounded-lg"
          >
            <option value="">
              Sort By
            </option>

            <option value="Newest">
              Newest First
            </option>

            <option value="Oldest">
              Oldest First
            </option>
          </select>

        </div>

      </div>

      <ReportTable
        reports={filteredReports}
        deleteReport={
          handleDeleteReport
        }
        editReport={setEditingReport}
      />

    </DashboardLayout>
  );
}

export default Reports;