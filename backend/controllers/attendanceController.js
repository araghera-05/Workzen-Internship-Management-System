const pool = require("../config/db");

// Get Attendance
const getAttendance = async (req, res) => {
  try {

    let result;

    if (req.user.role === "Mentor") {

      result = await pool.query(`
        SELECT
          a.*,
          u.full_name
        FROM attendance a
        JOIN users u
          ON a.user_id = u.id
        ORDER BY a.attendance_date DESC
      `);

    } else {

      result = await pool.query(
        `
        SELECT *
        FROM attendance
        WHERE user_id = $1
        ORDER BY attendance_date DESC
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
// Add Attendance
const addAttendance = async (req, res) => {
  try {
    const userId =
  req.user.role === "Mentor"
    ? req.body.user_id
    : req.user.id;

    const {
      attendance_date,
      status,
      check_in,
      check_out,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO attendance
      (
        user_id,
        attendance_date,
        status,
        check_in,
        check_out
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        userId,
        attendance_date,
        status,
        check_in,
        check_out,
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

// Delete Attendance
const deleteAttendance = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM attendance WHERE id=$1",
      [id]
    );

    res.status(200).json({
      message: "Attendance Deleted",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getAttendance,
  addAttendance,
  deleteAttendance,
};