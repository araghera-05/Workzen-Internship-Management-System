const pool = require("../config/db");

// Get Reports
// Mentor: returns weekly reports submitted by Interns (excluding Mentor-authored rows)
// Intern: returns only the authenticated Intern's own submitted weekly reports
const getReports = async (req, res) => {
  try {
    const { id: userId, role } = req.user || {};

    if (role === "Mentor") {
      const result = await pool.query(
        `
        SELECT
          r.id,
          r.user_id,
          u.full_name AS intern_name,
          r.week,
          r.title,
          r.description,
          r.submission_date,
          r.created_at
        FROM reports r
        INNER JOIN users u ON r.user_id = u.id
        WHERE u.role = 'Intern'
        ORDER BY r.created_at DESC
        `
      );
      return res.status(200).json(result.rows);
    }

    if (role === "Intern") {
      const result = await pool.query(
        `
        SELECT
          r.id,
          r.user_id,
          u.full_name AS intern_name,
          r.week,
          r.title,
          r.description,
          r.submission_date,
          r.created_at
        FROM reports r
        INNER JOIN users u ON r.user_id = u.id
        WHERE r.user_id = $1
        ORDER BY r.created_at DESC
        `,
        [userId]
      );
      return res.status(200).json(result.rows);
    }

    return res.status(403).json({
      message: "Access denied",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Add Report (Intern only)
const addReport = async (req, res) => {
  try {
    const { id: userId, role } = req.user || {};

    if (role !== "Intern") {
      return res.status(403).json({
        message: "Only interns can submit weekly reports",
      });
    }

    const { week, title, description } = req.body;

    if (!week || !title || !description) {
      return res.status(400).json({
        message: "Week, title, and description are required",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO reports
      (
        user_id,
        week,
        title,
        description
      )
      VALUES ($1,$2,$3,$4)
      RETURNING *
      `,
      [userId, week, title, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Update Report (Intern owner only)
const updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId, role } = req.user || {};

    if (role !== "Intern") {
      return res.status(403).json({
        message: "Only interns can edit their weekly reports",
      });
    }

    const { title, week, description, submission_date } = req.body;

    const updatedReport = await pool.query(
      `
      UPDATE reports
      SET
        title = $1,
        week = $2,
        description = $3,
        submission_date = $4
      WHERE id = $5 AND user_id = $6
      RETURNING *
      `,
      [title, week, description, submission_date, id, userId]
    );

    if (updatedReport.rowCount === 0) {
      const existing = await pool.query(
        "SELECT id FROM reports WHERE id = $1",
        [id]
      );
      if (existing.rowCount === 0) {
        return res.status(404).json({ message: "Report not found" });
      }
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(updatedReport.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error updating report",
    });
  }
};

// Delete Report (Intern owner only)
const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId, role } = req.user || {};

    if (role !== "Intern") {
      return res.status(403).json({
        message: "Only interns can delete their weekly reports",
      });
    }

    const deleted = await pool.query(
      "DELETE FROM reports WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );

    if (deleted.rowCount === 0) {
      const existing = await pool.query(
        "SELECT id FROM reports WHERE id = $1",
        [id]
      );
      if (existing.rowCount === 0) {
        return res.status(404).json({ message: "Report not found" });
      }
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({
      message: "Report Deleted",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getReports,
  addReport,
  updateReport,
  deleteReport,
};
