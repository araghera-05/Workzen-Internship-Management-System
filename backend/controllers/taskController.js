const pool = require("../config/db");

// Get Tasks
const getTasks = async (req, res) => {
  try {
    let result;

    // Mentor -> see all tasks
    if (req.user.role === "Mentor") {
      result = await pool.query(`
        SELECT
          t.*,
          u.full_name AS assigned_name
        FROM tasks t
        LEFT JOIN users u
        ON t.assigned_to = u.id
        ORDER BY t.created_at DESC
      `);
    }

    // Intern -> only tasks assigned to them
    else {
      result = await pool.query(
        `
        SELECT
          t.*,
          u.full_name AS assigned_name
        FROM tasks t
        LEFT JOIN users u
        ON t.assigned_to = u.id
        WHERE t.assigned_to = $1
        ORDER BY t.created_at DESC
        `,
        [req.user.id]
      );
    }

    res.status(200).json(result.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Add Task
const addTask = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      title,
      description,
      priority,
      status,
      start_date,
      end_date,
      assigned_to,
    } = req.body;

    let assignedBy = null;
    let assignedTo = null;

    if (req.user.role === "Mentor") {
      assignedBy = userId;
      assignedTo = assigned_to;
    }

    const result = await pool.query(
      `
      INSERT INTO tasks
      (
        user_id,
        title,
        description,
        priority,
        status,
        start_date,
        end_date,
        assigned_to,
        assigned_by
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *
      `,
      [
        assignedTo || userId,
        title,
        description,
        priority,
        status,
        start_date,
        end_date,
        assignedTo,
        assignedBy,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM tasks WHERE id=$1",
      [id]
    );

    res.status(200).json({
      message: "Task Deleted",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      priority,
      status,
      start_date,
      end_date,
      assigned_to,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE tasks
      SET
        title=$1,
        description=$2,
        priority=$3,
        status=$4,
        start_date=$5,
        end_date=$6,
        assigned_to=$7
      WHERE id=$8
      RETURNING *
      `,
      [
        title,
        description,
        priority,
        status,
        start_date,
        end_date,
        assigned_to || null,
        id,
      ]
    );

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getTasks,
  addTask,
  deleteTask,
  updateTask,
};