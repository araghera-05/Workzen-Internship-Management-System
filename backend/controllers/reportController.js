const pool = require("../config/db");

// Get Reports
const getReports = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `
      SELECT *
      FROM reports
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [userId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Add Report
const addReport = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      week,
      title,
      description,
    } = req.body;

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
      [
        userId,
        week,
        title,
        description,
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

const updateReport = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      week,
      description,
      submission_date,
    } = req.body;

    const updatedReport =
      await pool.query(
        `
        UPDATE reports
        SET
          title = $1,
          week = $2,
          description = $3,
          submission_date = $4
        WHERE id = $5
        RETURNING *
        `,
        [
          title,
          week,
          description,
          submission_date,
          id,
        ]
      );

    res.json(updatedReport.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message:
        "Error updating report",
    });
  }
};

// Delete Report
const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM reports WHERE id=$1",
      [id]
    );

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