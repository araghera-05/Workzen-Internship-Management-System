import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import TaskForm from "../components/tasks/TaskForm";
import TaskTable from "../components/tasks/TaskTable";
import TaskFilters from "../components/tasks/TaskFilters";

import {
  getTasks,
  addTask,
  deleteTask,
  updateTask,
} from "../services/authService";

function Tasks() {

  const role =
  localStorage.getItem("role");

  const [tasks, setTasks] = useState([]);
  console.log("ROLE:", localStorage.getItem("role"));
console.log("USER ID:", localStorage.getItem("userId"));
console.log("TASKS:", tasks);

  const [searchTerm, setSearchTerm] =
    useState("");

    const [editingTask, setEditingTask] = useState(null);

  const [priorityFilter, setPriorityFilter] =
    useState("All");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [sortBy, setSortBy] =
    useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddTask = async (
    taskData
  ) => {
    try {
      await addTask(taskData);
      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  const handleUpdateTask = async (
  id,
  taskData
) => {
  try {
    await updateTask(
      id,
      taskData
    );

    setEditingTask(null);

    fetchTasks();
  } catch (error) {
    console.log(error);
  }
};

  const handleDeleteTask = async (
    id
  ) => {
    try {
      await deleteTask(id);
      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  let filteredTasks = [...tasks];

  filteredTasks = filteredTasks.filter(
    (task) => {
      const matchesSearch =
        task.title
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      const matchesPriority =
        priorityFilter === "All" ||
        task.priority ===
          priorityFilter;

      const matchesStatus =
        statusFilter === "All" ||
        task.status === statusFilter;

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus
      );
    }
  );

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
  {role === "Mentor"
    ? "Task Management"
    : "My Tasks"}
</h1>

      {role === "Mentor" && (

  <TaskForm
    addTask={handleAddTask}
    updateTask={handleUpdateTask}
    editingTask={editingTask}
  />

)}

      <TaskFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        priorityFilter={
          priorityFilter
        }
        setPriorityFilter={
          setPriorityFilter
        }
        statusFilter={
          statusFilter
        }
        setStatusFilter={
          setStatusFilter
        }
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      <TaskTable
        tasks={filteredTasks}
        deleteTask={
          handleDeleteTask
        }
        editTask={
          setEditingTask
        }
      />
    </DashboardLayout>
  );
}

export default Tasks;