import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatDisplayDate, toDateInputValue } from "../utils/dateUtils";
import {
  FaCalendarAlt,
  FaCalendarCheck,
  FaCalendarTimes,
  FaExclamationTriangle,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaUserClock,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  PageHeader,
  StatCard,
} from "../components/ui";
import AttendanceForm from "../components/attendance/AttendanceForm";
import AttendanceTable from "../components/attendance/AttendanceTable";
import {
  addAttendance,
  deleteAttendance,
  getAttendance,
} from "../services/authService";

function Attendance() {
  const role = localStorage.getItem("role") || "Intern";

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getAttendance()
      .then((data) => {
        if (isCancelled) return;
        setAttendance(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load attendance records."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const refreshAttendance = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleAddAttendance = async (attendanceData) => {
    try {
      await addAttendance(attendanceData);
      toast.success("Attendance marked successfully");
      setIsFormOpen(false);
      refreshAttendance();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to mark attendance");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    try {
      await deleteAttendance(deletingRecord.id);
      toast.success("Attendance record deleted");
      setDeletingRecord(null);
      refreshAttendance();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to delete attendance record"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const totalCount = attendance.length;
  const presentCount = attendance.filter((r) => r.status === "Present").length;
  const absentCount = attendance.filter((r) => r.status === "Absent").length;
  const halfDayCount = attendance.filter(
    (r) => r.status === "Half Day"
  ).length;
  const leaveCount = attendance.filter((r) => r.status === "Leave").length;
  const attendancePct =
    totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : null;

  const filteredAttendance = attendance.filter((record) => {
    const matchesSearch =
      role !== "Mentor" ||
      !searchTerm ||
      record.full_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || record.status === statusFilter;

    const recordDate = toDateInputValue(record.attendance_date);
    const matchesFrom = !dateFrom || (recordDate && recordDate >= dateFrom);
    const matchesTo = !dateTo || (recordDate && recordDate <= dateTo);

    return matchesSearch && matchesStatus && matchesFrom && matchesTo;
  });

  const hasFilters =
    Boolean(searchTerm) ||
    statusFilter !== "All" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFrom("");
    setDateTo("");
  };

  const controlClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title={role === "Mentor" ? "Attendance Management" : "My Attendance"}
          description={
            role === "Mentor"
              ? "Record daily intern attendance and review historical logs."
              : "Track your attendance rate, check-in/out times, and leave history."
          }
          actions={
            role === "Mentor" && (
              <Button variant="primary" onClick={() => setIsFormOpen(true)}>
                <FaPlus size={12} />
                <span>Mark Attendance</span>
              </Button>
            )
          }
        />

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Attendance Rate"
            value={attendancePct !== null ? `${attendancePct}%` : "N/A"}
            icon={<FaCalendarAlt size={18} />}
            accent="brand"
            trend={{
              value: `${totalCount} total logs`,
              direction:
                attendancePct !== null && attendancePct >= 75
                  ? "up"
                  : "neutral",
            }}
          />
          <StatCard
            title="Present"
            value={presentCount}
            icon={<FaCalendarCheck size={18} />}
            accent="success"
          />
          <StatCard
            title="Absent"
            value={absentCount}
            icon={<FaCalendarTimes size={18} />}
            accent="danger"
          />
          <StatCard
            title="Half Day & Leave"
            value={halfDayCount + leaveCount}
            icon={<FaUserClock size={18} />}
            accent="warning"
            trend={{
              value: `${halfDayCount} half day`,
              direction: "neutral",
              label: `${leaveCount} leave`,
            }}
          />
        </div>

        {/* Date & Status Filter Bar */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {role === "Mentor" && (
              <div className="relative lg:col-span-3">
                <FaSearch
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  type="text"
                  aria-label="Search by intern name"
                  placeholder="Search intern name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${controlClass} pl-9`}
                />
              </div>
            )}

            <div
              className={
                role === "Mentor" ? "lg:col-span-3" : "lg:col-span-4"
              }
            >
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={controlClass}
              >
                <option value="All">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Leave">Leave</option>
              </select>
            </div>

            <div
              className={
                role === "Mentor" ? "lg:col-span-3" : "lg:col-span-4"
              }
            >
              <input
                type="date"
                aria-label="From date"
                title="From date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className={controlClass}
              />
            </div>

            <div
              className={`flex items-center gap-2 ${
                role === "Mentor" ? "lg:col-span-3" : "lg:col-span-4"
              }`}
            >
              <input
                type="date"
                aria-label="To date"
                title="To date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className={controlClass}
              />

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="small"
                  onClick={resetFilters}
                  title="Clear filters"
                  aria-label="Clear filters"
                  className="shrink-0"
                >
                  <FaTimes size={13} />
                </Button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <Card className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-12 rounded-xl bg-[var(--bg-surface-subtle)]"
              />
            ))}
          </Card>
        ) : error ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {error}
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setLoading(true);
                    refreshAttendance();
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <AttendanceTable
            attendance={filteredAttendance}
            role={role}
            onDelete={setDeletingRecord}
            onMarkNew={
              role === "Mentor" ? () => setIsFormOpen(true) : null
            }
          />
        )}
      </div>

      {/* Mentor Mark Attendance Modal */}
      {role === "Mentor" && (
        <Modal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          title="Mark Attendance"
          description="Log attendance status and optional check-in/check-out times for an intern."
          size="md"
        >
          <AttendanceForm
            addAttendance={handleAddAttendance}
            onCancel={() => setIsFormOpen(false)}
          />
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Attendance Record"
        message={`Are you sure you want to delete the attendance record${
          deletingRecord?.full_name
            ? ` for ${deletingRecord.full_name}`
            : ""
        } on ${
          formatDisplayDate(deletingRecord?.attendance_date, undefined, "this date")
        }?`}
        loading={isDeleting}
      />
    </DashboardLayout>
  );
}

export default Attendance;
