import { useEffect, useState } from "react";
import { getInterns } from "../../services/authService";
import { Button } from "../ui";

/**
 * Mentor attendance logging form supporting Present, Absent, Half Day, and Leave statuses.
 */
function AttendanceForm({ addAttendance, onCancel }) {
  const [interns, setInterns] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [record, setRecord] = useState({
    user_id: "",
    date: new Date().toISOString().split("T")[0],
    checkIn: "",
    checkOut: "",
    status: "",
  });

  useEffect(() => {
    let isCancelled = false;

    getInterns()
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setInterns(data);
        }
      })
      .catch(() => {
        // Handled silently; dropdown falls back to empty list
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setRecord((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await addAttendance({
        user_id: record.user_id,
        attendance_date: record.date,
        status: record.status,
        check_in: record.checkIn || null,
        check_out: record.checkOut || null,
      });

      setRecord({
        user_id: "",
        date: new Date().toISOString().split("T")[0],
        checkIn: "",
        checkOut: "",
        status: "",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="attendance-intern"
          className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
        >
          Intern
        </label>
        <select
          id="attendance-intern"
          name="user_id"
          value={record.user_id}
          onChange={handleChange}
          className={inputClass}
          required
        >
          <option value="">Select Intern</option>
          {interns.map((intern) => (
            <option key={intern.id} value={intern.id}>
              {intern.full_name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="attendance-date"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Date
          </label>
          <input
            id="attendance-date"
            type="date"
            name="date"
            value={record.date}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label
            htmlFor="attendance-status"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Status
          </label>
          <select
            id="attendance-status"
            name="status"
            value={record.status}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select Status</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Half Day">Half Day</option>
            <option value="Leave">Leave</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="attendance-check-in"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Check In (Optional)
          </label>
          <input
            id="attendance-check-in"
            type="time"
            name="checkIn"
            value={record.checkIn}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="attendance-check-out"
            className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
          >
            Check Out (Optional)
          </label>
          <input
            id="attendance-check-out"
            type="time"
            name="checkOut"
            value={record.checkOut}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={submitting}>
          Save Attendance
        </Button>
      </div>
    </form>
  );
}

export default AttendanceForm;
