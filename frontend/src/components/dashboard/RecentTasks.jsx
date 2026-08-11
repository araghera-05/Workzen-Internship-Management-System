function RecentTasks({ tasks }) {

  const recentTasks = [...tasks]
    .reverse()
    .slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-xl shadow">

      <h2 className="text-xl font-semibold mb-4">
        Recent Tasks
      </h2>

      {recentTasks.length === 0 ? (
        <p className="text-gray-500">
          No Tasks Available
        </p>
      ) : (
        <div className="space-y-3">

          {recentTasks.map((task, index) => (
            <div
              key={index}
              className="border-b pb-2"
            >
              <p className="font-medium">
                {task.title}
              </p>

              <span
                className={`text-sm ${
                  task.status === "Completed"
                    ? "text-green-600"
                    : task.status === "In Progress"
                    ? "text-yellow-600"
                    : "text-red-600"
                }`}
              >
                {task.status}
              </span>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default RecentTasks;