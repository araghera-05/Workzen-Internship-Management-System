import { NavLink } from "react-router-dom";

import {
  FaTachometerAlt,
  FaUser,
  FaTasks,
  FaFileAlt,
  FaCalendarCheck,
  FaCommentDots,
  FaChartLine,
} from "react-icons/fa";

function Sidebar() {
  const role =
    localStorage.getItem("role");

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl">

      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-3xl font-bold text-center">
          IMS
        </h1>

        <p className="text-xs text-slate-400 text-center mt-1">
          Internship Management System
        </p>
      </div>

      {/* User Card */}
      <div className="p-5 border-b border-slate-700">

        <div className="flex flex-col items-center">

          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold">
            {user?.full_name
              ?.charAt(0)
              ?.toUpperCase()}
          </div>

          <h3 className="mt-3 font-semibold text-lg">
            {user?.full_name}
          </h3>

          <span
            className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${
              role === "Mentor"
                ? "bg-purple-100 text-purple-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {role}
          </span>

        </div>

      </div>

      {/* Navigation */}
      <ul className="flex-1 p-4 space-y-2">

        <li>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaTachometerAlt />
            Dashboard
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaUser />
            Profile
          </NavLink>
        </li>

        <li>
  <NavLink
    to="/tasks"
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        isActive
          ? "bg-blue-600 text-white shadow-lg"
          : "hover:bg-slate-800"
      }`
    }
  >
    <FaTasks />

    {role === "Mentor"
      ? "Task Management"
      : "My Tasks"}
  </NavLink>
</li>

        <li>
          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaFileAlt />
            Reports
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/attendance"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaCalendarCheck />

            {role === "Mentor"
              ? "Attendance Management"
              : "My Attendance"}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/feedback"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaCommentDots />

            {role === "Mentor"
              ? "Feedback"
              : "My Feedback"}
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/progress"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "hover:bg-slate-800"
              }`
            }
          >
            <FaChartLine />
            Progress
          </NavLink>
        </li>

      </ul>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700 text-center text-xs text-slate-400">
        Internship Management System
      </div>

    </div>
  );
}

export default Sidebar;