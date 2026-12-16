const pool = require("../config/db");

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const INT_REGEX = /^\d+$/;

/**
 * Helper to build parameterized SQL filter fragments for intern and date range.
 */
const buildFilterClause = ({
  internColumn,
  dateColumn,
  internId,
  from,
  to,
  startIndex = 1,
}) => {
  const clauses = [];
  const params = [];
  let idx = startIndex;

  if (internId !== null && internColumn) {
    clauses.push(`${internColumn} = $${idx}`);
    params.push(internId);
    idx += 1;
  }

  if (from && dateColumn) {
    clauses.push(`${dateColumn} >= $${idx}`);
    params.push(from);
    idx += 1;
  }

  if (to && dateColumn) {
    clauses.push(`${dateColumn} <= $${idx}`);
    params.push(to);
    idx += 1;
  }

  return {
    sql: clauses.length > 0 ? `AND ${clauses.join(" AND ")}` : "",
    params,
  };
};

/**
 * GET /api/analytics/workforce
 * Mentor-only read-only aggregation endpoint for internship workforce analytics.
 * Supports optional query params: internId, from (YYYY-MM-DD), to (YYYY-MM-DD).
 */
const getWorkforceAnalytics = async (req, res) => {
  try {
    // Strictly restrict organization-wide workforce analytics to Mentors
    if (!req.user || req.user.role !== "Mentor") {
      return res.status(403).json({
        message: "Forbidden. Only Mentors can access workforce analytics.",
      });
    }

    const rawInternId = req.query.internId ? String(req.query.internId).trim() : "";
    const rawFrom = req.query.from ? String(req.query.from).trim() : "";
    const rawTo = req.query.to ? String(req.query.to).trim() : "";

    let internId = null;
    if (rawInternId) {
      if (!INT_REGEX.test(rawInternId) || Number(rawInternId) <= 0) {
        return res.status(400).json({
          message: "Invalid internId parameter.",
        });
      }
      internId = Number(rawInternId);
    }

    if (rawFrom && !DATE_REGEX.test(rawFrom)) {
      return res.status(400).json({
        message: "Invalid 'from' date format. Expected YYYY-MM-DD.",
      });
    }

    if (rawTo && !DATE_REGEX.test(rawTo)) {
      return res.status(400).json({
        message: "Invalid 'to' date format. Expected YYYY-MM-DD.",
      });
    }

    const from = rawFrom || null;
    const to = rawTo || null;

    if (from && to && from > to) {
      return res.status(400).json({
        message: "Invalid date range: 'from' date must be on or before 'to' date.",
      });
    }

    // 1. Intern directory (only id and full_name, no passwords/emails)
    const internsQuery = pool.query(
      `
      SELECT id, full_name
      FROM users
      WHERE role = 'Intern'
      ORDER BY full_name ASC
      `
    );

    // 2. Tasks aggregated strictly using assigned_to for Intern assignees
    const taskFilter = buildFilterClause({
      internColumn: "t.assigned_to",
      dateColumn: "t.created_at::date",
      internId,
      from,
      to,
    });

    const taskSummaryQuery = pool.query(
      `
      SELECT
        COUNT(*)::int AS total_tasks,
        COUNT(*) FILTER (WHERE t.status = 'Completed')::int AS completed_tasks,
        COUNT(*) FILTER (WHERE t.status = 'In Progress')::int AS in_progress_tasks,
        COUNT(*) FILTER (WHERE t.status = 'Pending')::int AS pending_tasks
      FROM tasks t
      INNER JOIN users u ON t.assigned_to = u.id
      WHERE u.role = 'Intern'
      ${taskFilter.sql}
      `,
      taskFilter.params
    );

    const taskPriorityQuery = pool.query(
      `
      SELECT
        COALESCE(NULLIF(t.priority, ''), 'Unspecified') AS priority,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE t.status = 'Completed')::int AS completed,
        COUNT(*) FILTER (WHERE t.status = 'In Progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE t.status = 'Pending')::int AS pending
      FROM tasks t
      INNER JOIN users u ON t.assigned_to = u.id
      WHERE u.role = 'Intern'
      ${taskFilter.sql}
      GROUP BY COALESCE(NULLIF(t.priority, ''), 'Unspecified')
      ORDER BY
        CASE COALESCE(NULLIF(t.priority, ''), 'Unspecified')
          WHEN 'High' THEN 1
          WHEN 'Medium' THEN 2
          WHEN 'Low' THEN 3
          ELSE 4
        END ASC
      `,
      taskFilter.params
    );

    // 3. Attendance aggregated strictly for users with role = 'Intern'
    const attendanceFilter = buildFilterClause({
      internColumn: "a.user_id",
      dateColumn: "a.attendance_date",
      internId,
      from,
      to,
    });

    const attendanceSummaryQuery = pool.query(
      `
      SELECT
        COUNT(*)::int AS total_records,
        COUNT(*) FILTER (WHERE a.status = 'Present')::int AS present_count,
        COUNT(*) FILTER (WHERE a.status = 'Half Day')::int AS half_day_count,
        COUNT(*) FILTER (WHERE a.status = 'Leave')::int AS leave_count,
        COUNT(*) FILTER (WHERE a.status = 'Absent')::int AS absent_count
      FROM attendance a
      INNER JOIN users u ON a.user_id = u.id
      WHERE u.role = 'Intern'
      ${attendanceFilter.sql}
      `,
      attendanceFilter.params
    );

    const attendanceTrendQuery = pool.query(
      `
      SELECT
        TO_CHAR(a.attendance_date, 'YYYY-MM-DD') AS date,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE a.status = 'Present')::int AS present,
        COUNT(*) FILTER (WHERE a.status = 'Half Day')::int AS half_day,
        COUNT(*) FILTER (WHERE a.status = 'Leave')::int AS leave,
        COUNT(*) FILTER (WHERE a.status = 'Absent')::int AS absent
      FROM attendance a
      INNER JOIN users u ON a.user_id = u.id
      WHERE u.role = 'Intern'
      ${attendanceFilter.sql}
      GROUP BY a.attendance_date
      ORDER BY a.attendance_date ASC
      `,
      attendanceFilter.params
    );

    // 4. Weekly reports authored by Interns ONLY (Mentor-authored reports excluded)
    const reportFilter = buildFilterClause({
      internColumn: "r.user_id",
      dateColumn: "COALESCE(r.submission_date, r.created_at::date)",
      internId,
      from,
      to,
    });

    const reportsByWeekQuery = pool.query(
      `
      SELECT
        r.week,
        COUNT(*)::int AS report_count,
        COUNT(DISTINCT r.user_id)::int AS unique_interns
      FROM reports r
      INNER JOIN users u ON r.user_id = u.id
      WHERE u.role = 'Intern'
      ${reportFilter.sql}
      GROUP BY r.week
      ORDER BY
        COALESCE(NULLIF(REGEXP_REPLACE(r.week, '[^0-9]', '', 'g'), '')::int, 999999) ASC,
        r.week ASC
      `,
      reportFilter.params
    );

    // 5. Feedback across all Mentors, grouped by rating and intern
    const feedbackFilter = buildFilterClause({
      internColumn: "f.intern_id",
      dateColumn: "f.created_at::date",
      internId,
      from,
      to,
    });

    const feedbackRatingQuery = pool.query(
      `
      SELECT
        f.rating::int AS rating,
        COUNT(*)::int AS count
      FROM feedbacks f
      INNER JOIN users ui ON f.intern_id = ui.id
      INNER JOIN users um ON f.mentor_id = um.id
      WHERE ui.role = 'Intern'
        AND um.role = 'Mentor'
        AND f.rating BETWEEN 1 AND 5
      ${feedbackFilter.sql}
      GROUP BY f.rating
      ORDER BY f.rating ASC
      `,
      feedbackFilter.params
    );

    // 6. Intern-wise comparison across tasks (assigned_to), attendance, intern reports, and all-mentor feedback
    const cteParams = [];
    let cteIdx = 1;

    const buildCteDateFilter = (col) => {
      const parts = [];
      if (from) {
        parts.push(`${col} >= $${cteIdx}`);
        cteParams.push(from);
        cteIdx += 1;
      }
      if (to) {
        parts.push(`${col} <= $${cteIdx}`);
        cteParams.push(to);
        cteIdx += 1;
      }
      return parts.length > 0 ? `AND ${parts.join(" AND ")}` : "";
    };

    const cteTaskDateSql = buildCteDateFilter("created_at::date");
    const cteAttendanceDateSql = buildCteDateFilter("attendance_date");
    const cteReportDateSql = buildCteDateFilter(
      "COALESCE(submission_date, created_at::date)"
    );
    const cteFeedbackDateSql = buildCteDateFilter("f.created_at::date");

    let internWhereSql = "";
    if (internId !== null) {
      internWhereSql = `AND u.id = $${cteIdx}`;
      cteParams.push(internId);
      cteIdx += 1;
    }

    const internComparisonQuery = pool.query(
      `
      WITH
        filtered_tasks AS (
          SELECT
            assigned_to AS intern_id,
            COUNT(*)::int AS total_tasks,
            COUNT(*) FILTER (WHERE status = 'Completed')::int AS completed_tasks,
            COUNT(*) FILTER (WHERE status = 'In Progress')::int AS in_progress_tasks,
            COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending_tasks
          FROM tasks
          WHERE assigned_to IS NOT NULL
          ${cteTaskDateSql}
          GROUP BY assigned_to
        ),
        filtered_attendance AS (
          SELECT
            user_id AS intern_id,
            COUNT(*)::int AS total_attendance,
            COUNT(*) FILTER (WHERE status = 'Present')::int AS present_days,
            COUNT(*) FILTER (WHERE status = 'Half Day')::int AS half_day_days,
            COUNT(*) FILTER (WHERE status = 'Leave')::int AS leave_days,
            COUNT(*) FILTER (WHERE status = 'Absent')::int AS absent_days
          FROM attendance
          WHERE 1=1
          ${cteAttendanceDateSql}
          GROUP BY user_id
        ),
        filtered_reports AS (
          SELECT
            user_id AS intern_id,
            COUNT(*)::int AS reports_submitted
          FROM reports
          WHERE 1=1
          ${cteReportDateSql}
          GROUP BY user_id
        ),
        filtered_feedbacks AS (
          SELECT
            f.intern_id,
            COUNT(*)::int AS feedback_count,
            ROUND(AVG(f.rating)::numeric, 2)::float AS average_rating
          FROM feedbacks f
          INNER JOIN users um ON f.mentor_id = um.id
          WHERE um.role = 'Mentor'
            AND f.rating BETWEEN 1 AND 5
          ${cteFeedbackDateSql}
          GROUP BY f.intern_id
        )
      SELECT
        u.id AS intern_id,
        u.full_name,
        COALESCE(ft.total_tasks, 0)::int AS total_tasks,
        COALESCE(ft.completed_tasks, 0)::int AS completed_tasks,
        COALESCE(ft.in_progress_tasks, 0)::int AS in_progress_tasks,
        COALESCE(ft.pending_tasks, 0)::int AS pending_tasks,
        COALESCE(fa.total_attendance, 0)::int AS total_attendance,
        COALESCE(fa.present_days, 0)::int AS present_days,
        COALESCE(fa.half_day_days, 0)::int AS half_day_days,
        COALESCE(fa.leave_days, 0)::int AS leave_days,
        COALESCE(fa.absent_days, 0)::int AS absent_days,
        COALESCE(fr.reports_submitted, 0)::int AS reports_submitted,
        COALESCE(ff.feedback_count, 0)::int AS feedback_count,
        ff.average_rating
      FROM users u
      LEFT JOIN filtered_tasks ft ON ft.intern_id = u.id
      LEFT JOIN filtered_attendance fa ON fa.intern_id = u.id
      LEFT JOIN filtered_reports fr ON fr.intern_id = u.id
      LEFT JOIN filtered_feedbacks ff ON ff.intern_id = u.id
      WHERE u.role = 'Intern'
      ${internWhereSql}
      ORDER BY u.full_name ASC
      `,
      cteParams
    );

    const [
      internsRes,
      taskSummaryRes,
      taskPriorityRes,
      attendanceSummaryRes,
      attendanceTrendRes,
      reportsByWeekRes,
      feedbackRatingRes,
      internComparisonRes,
    ] = await Promise.all([
      internsQuery,
      taskSummaryQuery,
      taskPriorityQuery,
      attendanceSummaryQuery,
      attendanceTrendQuery,
      reportsByWeekQuery,
      feedbackRatingQuery,
      internComparisonQuery,
    ]);

    const interns = internsRes.rows;
    const taskSummary = taskSummaryRes.rows[0] || {
      total_tasks: 0,
      completed_tasks: 0,
      in_progress_tasks: 0,
      pending_tasks: 0,
    };
    const attendanceSummary = attendanceSummaryRes.rows[0] || {
      total_records: 0,
      present_count: 0,
      half_day_count: 0,
      leave_count: 0,
      absent_count: 0,
    };

    const reportsByWeek = reportsByWeekRes.rows.map((row) => ({
      week: row.week,
      reportCount: row.report_count,
      uniqueInterns: row.unique_interns,
    }));

    const totalInternReports = reportsByWeek.reduce(
      (sum, row) => sum + row.reportCount,
      0
    );

    // Ensure all 1–5 rating buckets exist cleanly for distribution charting
    const ratingMap = new Map(
      feedbackRatingRes.rows.map((row) => [Number(row.rating), row.count])
    );
    const feedbackRatingDistribution = [1, 2, 3, 4, 5].map((rating) => ({
      rating,
      label: `${rating} Star${rating > 1 ? "s" : ""}`,
      count: ratingMap.get(rating) || 0,
    }));

    const totalFeedbacks = feedbackRatingDistribution.reduce(
      (sum, item) => sum + item.count,
      0
    );
    const weightedRatingSum = feedbackRatingDistribution.reduce(
      (sum, item) => sum + item.rating * item.count,
      0
    );
    const averageFeedbackRating =
      totalFeedbacks > 0
        ? Number((weightedRatingSum / totalFeedbacks).toFixed(2))
        : null;

    const internComparison = internComparisonRes.rows.map((row) => ({
      internId: row.intern_id,
      fullName: row.full_name,
      totalTasks: row.total_tasks,
      completedTasks: row.completed_tasks,
      inProgressTasks: row.in_progress_tasks,
      pendingTasks: row.pending_tasks,
      taskCompletionRate:
        row.total_tasks > 0
          ? Math.round((row.completed_tasks / row.total_tasks) * 100)
          : null,
      totalAttendance: row.total_attendance,
      presentDays: row.present_days,
      halfDayDays: row.half_day_days,
      leaveDays: row.leave_days,
      absentDays: row.absent_days,
      attendanceRate:
        row.total_attendance > 0
          ? Math.round((row.present_days / row.total_attendance) * 100)
          : null,
      reportsSubmitted: row.reports_submitted,
      feedbackCount: row.feedback_count,
      averageRating:
        row.average_rating !== null ? Number(row.average_rating) : null,
    }));

    const activeInternsWithTasks = internComparison.filter(
      (i) => i.totalTasks > 0
    ).length;
    const activeInternsWithAttendance = internComparison.filter(
      (i) => i.totalAttendance > 0
    ).length;

    const taskCompletionRate =
      taskSummary.total_tasks > 0
        ? Math.round(
            (taskSummary.completed_tasks / taskSummary.total_tasks) * 100
          )
        : null;

    const attendanceRate =
      attendanceSummary.total_records > 0
        ? Math.round(
            (attendanceSummary.present_count /
              attendanceSummary.total_records) *
              100
          )
        : null;

    return res.status(200).json({
      filters: {
        internId,
        from,
        to,
      },
      interns,
      overview: {
        totalInterns: interns.length,
        filteredInternsCount: internComparison.length,
        activeInternsWithTasks,
        activeInternsWithAttendance,
        totalTasks: taskSummary.total_tasks,
        completedTasks: taskSummary.completed_tasks,
        inProgressTasks: taskSummary.in_progress_tasks,
        pendingTasks: taskSummary.pending_tasks,
        taskCompletionRate,
        totalAttendanceRecords: attendanceSummary.total_records,
        presentAttendanceRecords: attendanceSummary.present_count,
        attendanceRate,
        totalInternReports,
        totalFeedbacks,
        averageFeedbackRating,
      },
      tasksByStatus: [
        { status: "Completed", count: taskSummary.completed_tasks },
        { status: "In Progress", count: taskSummary.in_progress_tasks },
        { status: "Pending", count: taskSummary.pending_tasks },
      ],
      tasksByPriority: taskPriorityRes.rows.map((row) => ({
        priority: row.priority,
        total: row.total,
        completed: row.completed,
        inProgress: row.in_progress,
        pending: row.pending,
      })),
      attendanceByStatus: [
        { status: "Present", count: attendanceSummary.present_count },
        { status: "Half Day", count: attendanceSummary.half_day_count },
        { status: "Leave", count: attendanceSummary.leave_count },
        { status: "Absent", count: attendanceSummary.absent_count },
      ],
      attendanceTrend: attendanceTrendRes.rows.map((row) => ({
        date: row.date,
        total: row.total,
        present: row.present,
        halfDay: row.half_day,
        leave: row.leave,
        absent: row.absent,
      })),
      reportsByWeek,
      feedbackRatingDistribution,
      internComparison,
    });
  } catch (error) {
    console.error("Workforce Analytics Error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getWorkforceAnalytics,
};
