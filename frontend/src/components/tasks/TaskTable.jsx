import TaskRow from "./TaskRow";

function TaskTable({
  tasks,
  deleteTask,
  editTask,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">

      <div className="px-6 py-5 border-b">
        <h2 className="text-xl font-semibold">
          <div>
  <h2 className="text-xl font-bold text-gray-800">
    Task List
  </h2>
  <p className="text-sm text-gray-500 mt-1">
    View and manage assigned tasks
  </p>
</div>
        </h2>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead className="bg-gray-100">
            <tr>

              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                Title
              </th>

              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                Priority
              </th>

              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                Status
              </th>

              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                Due Date
              </th>

              {localStorage.getItem("role") === "Mentor" && (
  <th className="px-6 py-4 text-left font-semibold text-gray-700">
    Assigned To
  </th>
)}

             {localStorage.getItem("role") === "Mentor" && (
  <th className="px-6 py-4 text-left font-semibold text-gray-700">
    Actions
  </th>
)}
            </tr>
          </thead>

          <tbody>

            {tasks.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-10 text-gray-500"
                >
                 <div className="flex flex-col items-center justify-center py-8">
  <div className="text-5xl mb-2">📋</div>
  <p className="font-medium text-gray-600">
    No Tasks Available
  </p>
  <p className="text-sm text-gray-400">
    Tasks assigned by mentor will appear here
  </p>
</div>
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  deleteTask={deleteTask}
                  editTask={editTask}
                />
              ))
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default TaskTable;