function TaskRow({
  task,
  deleteTask,
  editTask,
}) {
  
 const role =
    localStorage.getItem("role");


  const handleDelete = () => {
    const confirmDelete =
      window.confirm(
        `Delete "${task.title}"?`
      );

    if (!confirmDelete) return;

    deleteTask(task.id);
  };

 return (
  <tr className="border-b hover:bg-blue-50 hover:shadow-sm transition-all duration-300">

    <td className="px-6 py-4">
      {task.title}
    </td>

    <td className="px-6 py-4">
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${
          task.priority === "High"
            ? "bg-red-100 text-red-700"
            : task.priority === "Medium"
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {task.priority}
      </span>
    </td>

    <td className="px-6 py-4">
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${
          task.status === "Completed"
            ? "bg-green-100 text-green-700"
            : task.status === "In Progress"
            ? "bg-blue-100 text-blue-700"
            : "bg-yellow-100 text-yellow-700"
        }`}
      >
        {task.status}
      </span>
    </td>

    <td className="px-6 py-4">
      {new Date(
        task.end_date
      ).toLocaleDateString()}
    </td>

    {role === "Mentor" && (
  <td className="px-6 py-4">
    {task.assigned_name || "-"}
  </td>
)}

    <td className="px-6 py-4">

      {role === "Mentor" && (
        <div className="flex gap-2">

          <button
            onClick={() =>
              editTask(task)
            }
            className="
px-4 py-2
bg-blue-600
hover:bg-blue-700
text-white
rounded-lg
font-medium
shadow-sm
hover:shadow-md
transition-all
duration-300
"
          >
            Edit
          </button>

          <button
            onClick={handleDelete}
            className="
px-4 py-2
bg-red-600
hover:bg-red-700
text-white
rounded-lg
font-medium
shadow-sm
hover:shadow-md
transition-all
duration-300
"
          >
            Delete
          </button>

        </div>
      )}

    </td>

  </tr>
);
}

export default TaskRow;