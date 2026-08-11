import { useState, useEffect } from "react";
import { getInterns } from "../../services/authService";

function AttendanceForm({ addAttendance }) {

  const [interns, setInterns] =
    useState([]);

  const [record, setRecord] =
    useState({
      user_id: "",
      date: "",
      checkIn: "",
      checkOut: "",
      status: "",
    });

  useEffect(() => {
    fetchInterns();
  }, []);

  const fetchInterns = async () => {
    try {
      const data =
        await getInterns();

      setInterns(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setRecord({
      ...record,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await addAttendance({
      user_id: record.user_id,
      attendance_date:
        record.date,
      status:
        record.status,
      check_in:
        record.checkIn,
      check_out:
        record.checkOut,
    });

    setRecord({
      user_id: "",
      date: "",
      checkIn: "",
      checkOut: "",
      status: "",
    });
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow mb-6">

      <h2 className="text-xl font-semibold mb-4">
        Mark Attendance
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >

        <select
          name="user_id"
          value={record.user_id}
          onChange={handleChange}
          className="border p-3 rounded-xl"
          required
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

        <input
          type="date"
          name="date"
          value={record.date}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        />

        <select
          name="status"
          value={record.status}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        >
          <option value="">
            Select Status
          </option>

          <option value="Present">
            Present
          </option>

          <option value="Absent">
            Absent
          </option>

          <option value="Half Day">
            Half Day
          </option>

          <option value="Leave">
            Leave
          </option>

        </select>

        <input
          type="time"
          name="checkIn"
          value={record.checkIn}
          onChange={handleChange}
          className="border p-3 rounded-lg"
        />

        <input
          type="time"
          name="checkOut"
          value={record.checkOut}
          onChange={handleChange}
          className="border p-3 rounded-lg"
        />

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg md:col-span-2"
        >
          Mark Attendance
        </button>

      </form>

    </div>
  );
}

export default AttendanceForm;