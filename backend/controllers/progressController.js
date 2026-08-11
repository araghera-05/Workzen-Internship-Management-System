const pool = require("../config/db");

const getProgress = async (req, res) => {
  try {
    const userId =
  req.user.role === "Mentor" &&
  req.params.userId
    ? req.params.userId
    : req.user.id;

    const totalTasksResult =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM tasks
        WHERE user_id = $1
        `,
        [userId]
      );

    const completedTasksResult =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM tasks
        WHERE user_id = $1
        AND status = 'Completed'
        `,
        [userId]
      );

    const reportsResult =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM reports
        WHERE user_id = $1
        `,
        [userId]
      );

    const attendanceResult =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM attendance
        WHERE user_id = $1
        `,
        [userId]
      );

    const presentResult =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM attendance
        WHERE user_id = $1
        AND status='Present'
        `,
        [userId]
      );

    const totalTasks =
      Number(
        totalTasksResult.rows[0].count
      );

    const completedTasks =
      Number(
        completedTasksResult.rows[0]
          .count
      );

    const reportsSubmitted =
      Number(
        reportsResult.rows[0].count
      );

    const totalAttendance =
      Number(
        attendanceResult.rows[0].count
      );

    const presentDays =
      Number(
        presentResult.rows[0].count
      );

    const completionPercentage =
      totalTasks > 0
        ? Math.round(
            (completedTasks /
              totalTasks) *
              100
          )
        : 0;

    const attendancePercentage =
      totalAttendance > 0
        ? Math.round(
            (presentDays /
              totalAttendance) *
              100
          )
        : 0;

    res.status(200).json({
      totalTasks,
      completedTasks,
      pendingTasks:
        totalTasks -
        completedTasks,

      reportsSubmitted,

      attendancePercentage,

      completionPercentage,

      internshipStatus:
        completionPercentage >= 70
          ? "On Track"
          : "Needs Improvement",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getProgress,
};