import { useState, useEffect } from "react";
import { getInterns } from "../../services/authService";

function TaskForm({
  addTask,
  updateTask,
  editingTask,
}) {
  const role =
    localStorage.getItem("role");

  const [interns, setInterns] =
    useState([]);

console.log("Interns:", interns);

  const [task, setTask] = useState({
    title: "",
    description: "",
    priority: "",
    status: "",
    dueDate: "",
    assigned_to: "",
  });

  useEffect(() => {
    const fetchInterns = async () => {
      try {
        const data =
          await getInterns();

        setInterns(data);
      } catch (error) {
        console.log(error);
      }
    };

    if (role === "Mentor") {
      fetchInterns();
    }
  }, [role]);

  useEffect(() => {
    if (editingTask) {
      setTask({
        title:
          editingTask.title || "",

        description:
          editingTask.description ||
          "",

        priority:
          editingTask.priority || "",

        status:
          editingTask.status || "",

        dueDate:
          editingTask.end_date?.split(
            "T"
          )[0] || "",

        assigned_to:
          editingTask.assigned_to ||
          "",
      });
    }
  }, [editingTask]);

  const handleChange = (e) => {
    setTask({
      ...task,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const taskData = {
      title: task.title,
      description:
        task.description,
      priority: task.priority,
      status: task.status,
      start_date: new Date()
        .toISOString()
        .split("T")[0],
      end_date: task.dueDate,
      assigned_to:
        task.assigned_to,
    };

    if (editingTask) {
      await updateTask(
        editingTask.id,
        taskData
      );
    } else {
      await addTask(taskData);
    }

    setTask({
      title: "",
      description: "",
      priority: "",
      status: "",
      dueDate: "",
      assigned_to: "",
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow mb-6">
      <h2 className="text-xl font-semibold mb-4">
        {editingTask
          ? "Edit Task"
          : "Add New Task"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <input
          type="text"
          name="title"
          placeholder="Task Title"
          value={task.title}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        />

        <input
          type="date"
          name="dueDate"
          value={task.dueDate}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        />

        <select
          name="priority"
          value={task.priority}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        >
          <option value="">
            Select Priority
          </option>
          <option value="Low">
            Low
          </option>
          <option value="Medium">
            Medium
          </option>
          <option value="High">
            High
          </option>
        </select>

        <select
          name="status"
          value={task.status}
          onChange={handleChange}
          className="border p-3 rounded-lg"
          required
        >
          <option value="">
            Select Status
          </option>
          <option value="Pending">
            Pending
          </option>
          <option value="In Progress">
            In Progress
          </option>
          <option value="Completed">
            Completed
          </option>
        </select>

        {role === "Mentor" && (
          <select
            name="assigned_to"
            value={task.assigned_to}
            onChange={handleChange}
            className="border p-3 rounded-lg md:col-span-2"
            required
          >
            <option value="">
              Assign Task To Intern
            </option>

            {interns.map(
              (intern) => (
                <option
                  key={intern.id}
                  value={intern.id}
                >
                  {intern.full_name}
                </option>
              )
            )}
          </select>
        )}

        <textarea
          name="description"
          placeholder="Task Description"
          value={task.description}
          onChange={handleChange}
          className="border p-3 rounded-lg md:col-span-2"
          rows="4"
        />

        <button
          type="submit"
          className="
md:col-span-2
w-full
bg-gradient-to-r
from-blue-600
to-indigo-600
hover:from-blue-700
hover:to-indigo-700
text-white
py-4
rounded-xl
font-semibold
text-lg
shadow-md
hover:shadow-xl
transition-all
duration-300
"
        >
          {editingTask
            ? "Update Task"
            : "Add Task"}
        </button>
      </form>
    </div>
  );
}

export default TaskForm;