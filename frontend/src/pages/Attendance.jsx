import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import AttendanceForm from "../components/attendance/AttendanceForm";
import AttendanceTable from "../components/attendance/AttendanceTable";

import {
  getAttendance,
  addAttendance,
  deleteAttendance,
} from "../services/authService";

function Attendance() {

  const role =
  localStorage.getItem("role");

  const [attendance, setAttendance] =
    useState([]);

  const [editingIndex, setEditingIndex] =
    useState(null);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const data =
        await getAttendance();
          console.log(attendance);
      setAttendance(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddAttendance =
    async (attendanceData) => {
      try {
        await addAttendance(
          attendanceData
        );

        fetchAttendance();
      } catch (error) {
        console.log(error);
      }
    };

  const handleDeleteAttendance =
    async (id) => {
      try {
        await deleteAttendance(id);

        fetchAttendance();
      } catch (error) {
        console.log(error);
      }
    };

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
        Attendance Management
      </h1>

      {role === "Mentor" && (

  <AttendanceForm
    addAttendance={
      handleAddAttendance
    }
  />

)}

      <AttendanceTable
        attendance={attendance}
        deleteAttendance={
          handleDeleteAttendance
        }
      />
    </DashboardLayout>
  );
}

export default Attendance;