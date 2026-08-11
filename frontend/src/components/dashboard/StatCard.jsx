import {
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaFileAlt,
  FaUsers,
  FaCalendarCheck,
} from "react-icons/fa";

function StatCard({
  title,
  value,
  color,
}) {
  const getIcon = () => {
    switch (title) {
      case "Total Tasks":
        return <FaTasks size={24} />;

      case "Completed Tasks":
        return <FaCheckCircle size={24} />;

      case "Pending Tasks":
        return <FaClock size={24} />;

      case "Reports Submitted":
        return <FaFileAlt size={24} />;

      case "Total Interns":
        return <FaUsers size={24} />;

      case "Attendance %":
        return <FaCalendarCheck size={24} />;

      default:
        return null;
    }
  };

  return (
    <div
      className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border-l-4 hover:-translate-y-1"
      style={{ borderColor: color }}
    >
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-gray-500 text-sm font-medium">
            {title}
          </h3>

          <p className="text-4xl font-bold mt-3">
            {value}
          </p>
        </div>

        <div style={{ color }}>
          {getIcon()}
        </div>
      </div>
    </div>
  );
}

export default StatCard;