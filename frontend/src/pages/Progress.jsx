import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  getProgress,
  getInternProgress,
  getInterns,
} from "../services/authService";

import {
  FaCheckCircle,
  FaClock,
  FaFileAlt,
  FaCalendarCheck,
} from "react-icons/fa";

function Progress() {
  const role = localStorage.getItem("role");

  const [progress, setProgress] = useState(null);
  const [interns, setInterns] = useState([]);
  const [selectedIntern, setSelectedIntern] = useState("");

  useEffect(() => {
    if (role === "Mentor") {
      fetchInterns();
    }

    fetchProgress();
  }, []);

  const fetchInterns = async () => {
    try {
      const data = await getInterns();
      setInterns(data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchProgress = async (userId = null) => {
    try {
      const data =
        role === "Mentor" && userId
          ? await getInternProgress(userId)
          : await getProgress();

      setProgress(data);
    } catch (error) {
      console.log(error);
    }
  };

  if (!progress) {
    return (
      <DashboardLayout>
        <p>Loading...</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
        Internship Progress
      </h1>

      {role === "Mentor" && (
        <div className="mb-6">
          <select
            value={selectedIntern}
            onChange={(e) => {
              setSelectedIntern(e.target.value);
              fetchProgress(e.target.value);
            }}
            className="border p-3 rounded-xl shadow-sm w-full md:w-80"
          >
            <option value="">
              Select Intern
            </option>

            {interns.map((intern) => (
              <option
                key={intern.id}
                value={intern.id}
              >
                {intern.full_name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">

        <div className="bg-white p-5 rounded-2xl shadow-md">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Completed Tasks
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {progress.completedTasks}
              </h3>
            </div>

            <FaCheckCircle
              size={32}
              className="text-green-500"
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-md">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Pending Tasks
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {progress.pendingTasks}
              </h3>
            </div>

            <FaClock
              size={32}
              className="text-red-500"
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-md">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Reports Submitted
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {progress.reportsSubmitted}
              </h3>
            </div>

            <FaFileAlt
              size={32}
              className="text-purple-500"
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-md">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Attendance
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {progress.attendancePercentage}%
              </h3>
            </div>

            <FaCalendarCheck
              size={32}
              className="text-yellow-500"
            />
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

export default Progress;