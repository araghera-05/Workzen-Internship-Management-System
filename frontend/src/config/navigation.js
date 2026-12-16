import {
  FaTachometerAlt,
  FaTasks,
  FaCalendarCheck,
  FaFileAlt,
  FaCommentDots,
  FaChartLine,
  FaUser,
  FaChartBar,
  FaUserShield,
} from "react-icons/fa";

/**
 * Centralized role-based navigation configuration for Workzen.
 * Uses the existing "Intern" and "Mentor" roles and reserves
 * non-navigating placeholders for future Workforce Intelligence modules.
 */
export const NAV_GROUPS = [
  {
    id: "overview",
    label: "Overview",
    roles: ["Mentor", "Intern"],
    items: [
      {
        id: "dashboard",
        to: "/dashboard",
        icon: FaTachometerAlt,
        roles: ["Mentor", "Intern"],
        getLabel: () => "Dashboard",
      },
    ],
  },
  {
    id: "workspace",
    label: "Internship Workspace",
    roles: ["Mentor", "Intern"],
    items: [
      {
        id: "tasks",
        to: "/tasks",
        icon: FaTasks,
        roles: ["Mentor", "Intern"],
        getLabel: (role) =>
          role === "Mentor" ? "Task Management" : "My Tasks",
      },
      {
        id: "attendance",
        to: "/attendance",
        icon: FaCalendarCheck,
        roles: ["Mentor", "Intern"],
        getLabel: (role) =>
          role === "Mentor" ? "Attendance Management" : "My Attendance",
      },
      {
        id: "reports",
        to: "/reports",
        icon: FaFileAlt,
        roles: ["Mentor", "Intern"],
        getLabel: () => "Weekly Reports",
      },
      {
        id: "feedback",
        to: "/feedback",
        icon: FaCommentDots,
        roles: ["Mentor", "Intern"],
        getLabel: (role) => (role === "Mentor" ? "Feedback" : "My Feedback"),
      },
      {
        id: "progress",
        to: "/progress",
        icon: FaChartLine,
        roles: ["Mentor", "Intern"],
        getLabel: () => "Progress",
      },
      {
        id: "profile",
        to: "/profile",
        icon: FaUser,
        roles: ["Mentor", "Intern"],
        getLabel: () => "Profile",
      },
    ],
  },
  {
    id: "intelligence",
    label: "Intelligence",
    roles: ["Mentor"],
    items: [
      {
        id: "workforce-analytics",
        to: "/workforce-analytics",
        icon: FaChartBar,
        roles: ["Mentor"],
        getLabel: () => "Workforce Analytics",
      },
      {
        id: "employee-attrition",
        to: "/employee-attrition",
        icon: FaUserShield,
        roles: ["Mentor"],
        getLabel: () => "Employee Attrition",
      },
    ],
  },
];

/**
 * Resolves the page title and group breadcrumb for the active route.
 */
export function getRouteMeta(pathname, role) {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (item.to && pathname === item.to) {
        return {
          title: item.getLabel(role),
          group: group.label,
        };
      }
    }
  }

  return {
    title: "Dashboard",
    group: "Overview",
  };
}
