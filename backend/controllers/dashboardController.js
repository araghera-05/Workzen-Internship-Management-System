const pool = require("../config/db");

const getDashboardStats = async (
  req,
  res
) => {
  try {

    // INTERN DASHBOARD
    if (
      req.user.role === "Intern"
    ) {

      const userId =
        req.user.id;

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
          AND status='Completed'
          `,
          [userId]
        );

      const pendingTasksResult =
        await pool.query(
          `
          SELECT COUNT(*)
          FROM tasks
          WHERE user_id = $1
          AND status='Pending'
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

      const attendancePercentage =
        Number(
          attendanceResult.rows[0]
            .count
        ) > 0
          ? Math.round(
              (Number(
                presentResult.rows[0]
                  .count
              ) /
                Number(
                  attendanceResult
                    .rows[0].count
                )) *
                100
            )
          : 0;

      return res.json({
        totalTasks:
          Number(
            totalTasksResult.rows[0]
              .count
          ),
        completedTasks:
          Number(
            completedTasksResult
              .rows[0].count
          ),
        pendingTasks:
          Number(
            pendingTasksResult
              .rows[0].count
          ),
        reportsSubmitted:
          Number(
            reportsResult.rows[0]
              .count
          ),
        attendancePercentage,
      });

    }

    // MENTOR DASHBOARD

    const totalInterns =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM users
        WHERE role='Intern'
        `
      );

    const totalTasks =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM tasks
        `
      );

    const completedTasks =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM tasks
        WHERE status='Completed'
        `
      );

    const pendingTasks =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM tasks
        WHERE status='Pending'
        `
      );

    const reportsSubmitted =
      await pool.query(
        `
        SELECT COUNT(*)
        FROM reports
        `
      );

    res.json({
      totalInterns:
        Number(
          totalInterns.rows[0]
            .count
        ),

      totalTasks:
        Number(
          totalTasks.rows[0]
            .count
        ),

      completedTasks:
        Number(
          completedTasks.rows[0]
            .count
        ),

      pendingTasks:
        Number(
          pendingTasks.rows[0]
            .count
        ),

      reportsSubmitted:
        Number(
          reportsSubmitted
            .rows[0].count
        ),
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });

  }
};

module.exports = {
  getDashboardStats,
};