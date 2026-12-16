const path = require("path");
const pool = require("../config/db");
const {
  DatasetValidationError,
  parseCsvBuffer,
  parseXlsxBuffer,
  validateAndTransformDataset,
} = require("../utils/attritionParser");

const INSERT_BATCH_SIZE = 500;

/**
 * Inserts validated attrition records in parameterized batches inside an active transaction.
 */
const insertRecordsInBatches = async (client, datasetId, records) => {
  for (let start = 0; start < records.length; start += INSERT_BATCH_SIZE) {
    const batch = records.slice(start, start + INSERT_BATCH_SIZE);
    const values = [];
    const placeholders = [];

    batch.forEach((rec, idx) => {
      const base = idx * 13;
      placeholders.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13})`
      );
      values.push(
        datasetId,
        rec.rowNumber,
        rec.employeeRef,
        rec.department,
        rec.jobRole,
        rec.attrition,
        rec.age,
        rec.yearsAtCompany,
        rec.jobSatisfaction,
        rec.workLifeBalance,
        rec.monthlyIncome,
        rec.overTime,
        JSON.stringify(rec.rawRecord)
      );
    });

    await client.query(
      `
      INSERT INTO attrition_records (
        dataset_id,
        row_number,
        employee_ref,
        department,
        job_role,
        attrition,
        age,
        years_at_company,
        job_satisfaction,
        work_life_balance,
        monthly_income,
        over_time,
        raw_record
      )
      VALUES ${placeholders.join(", ")}
      `,
      values
    );
  }
};

/**
 * POST /api/attrition/upload
 * Parses, validates, and persists an employee dataset transactionally for the authenticated Mentor.
 */
const uploadAttritionDataset = async (req, res) => {
  const ext = path.extname(req.file.originalname || "").toLowerCase();
  const fileType = ext === ".xlsx" ? "xlsx" : "csv";

  let parsedRows;
  let validated;

  try {
    parsedRows =
      fileType === "xlsx"
        ? await parseXlsxBuffer(req.file.buffer)
        : parseCsvBuffer(req.file.buffer);

    validated = validateAndTransformDataset(parsedRows);
  } catch (err) {
    if (err instanceof DatasetValidationError) {
      return res.status(err.statusCode).json({
        message: err.message,
        errors: err.details,
      });
    }
    console.error("Attrition parse error:", err);
    return res.status(400).json({
      message: "Failed to parse uploaded dataset.",
    });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Scope ownership strictly from verified JWT user ID (req.user.id)
    const datasetResult = await client.query(
      `
      INSERT INTO attrition_datasets (
        uploaded_by,
        file_name,
        file_type,
        file_size_bytes,
        total_rows,
        original_columns,
        column_mapping,
        column_missing_counts,
        duplicate_summary
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING
        id,
        file_name,
        file_type,
        file_size_bytes,
        total_rows,
        original_columns,
        column_mapping,
        column_missing_counts,
        duplicate_summary,
        created_at
      `,
      [
        req.user.id,
        path.basename(req.file.originalname).slice(0, 255),
        fileType,
        req.file.size,
        validated.totalRows,
        JSON.stringify(validated.originalColumns),
        JSON.stringify(validated.columnMapping),
        JSON.stringify(validated.columnMissingCounts),
        JSON.stringify(validated.duplicateSummary),
      ]
    );

    const dataset = datasetResult.rows[0];
    await insertRecordsInBatches(client, dataset.id, validated.records);

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Employee dataset uploaded and validated successfully.",
      dataset,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Attrition transaction error:", error);
    return res.status(500).json({
      message: "Failed to store validated dataset. Transaction rolled back.",
    });
  } finally {
    client.release();
  }
};

/**
 * GET /api/attrition/datasets
 * Lists datasets owned by the authenticated Mentor.
 */
const listAttritionDatasets = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        id,
        file_name,
        file_type,
        file_size_bytes,
        total_rows,
        original_columns,
        column_mapping,
        column_missing_counts,
        duplicate_summary,
        created_at
      FROM attrition_datasets
      WHERE uploaded_by = $1
      ORDER BY created_at DESC, id DESC
      `,
      [req.user.id]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("List attrition datasets error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

/**
 * GET /api/attrition/datasets/:id
 * Returns descriptive analytics, data quality summary, and sanitized analytical preview rows
 * for a dataset owned by the authenticated Mentor. Never exposes raw_record or employee PII.
 */
const getAttritionDatasetAnalytics = async (req, res) => {
  try {
    const datasetId = Number(req.params.id);
    if (!Number.isInteger(datasetId) || datasetId <= 0) {
      return res.status(400).json({ message: "Invalid dataset ID." });
    }

    const datasetRes = await pool.query(
      `
      SELECT
        id,
        file_name,
        file_type,
        file_size_bytes,
        total_rows,
        original_columns,
        column_mapping,
        column_missing_counts,
        duplicate_summary,
        created_at
      FROM attrition_datasets
      WHERE id = $1 AND uploaded_by = $2
      `,
      [datasetId, req.user.id]
    );

    if (datasetRes.rows.length === 0) {
      return res.status(404).json({ message: "Dataset not found." });
    }

    const dataset = datasetRes.rows[0];
    const mapping = dataset.column_mapping || {};

    const overviewQuery = pool.query(
      `
      SELECT
        COUNT(*)::int AS total_employees,
        COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS employees_left,
        COUNT(*) FILTER (WHERE attrition = 'No')::int AS employees_stayed
      FROM attrition_records
      WHERE dataset_id = $1
      `,
      [datasetId]
    );

    const departmentQuery = pool.query(
      `
      SELECT
        department,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
        COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
        ROUND(
          (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
          2
        )::float AS attrition_rate
      FROM attrition_records
      WHERE dataset_id = $1
      GROUP BY department
      ORDER BY attrition_rate DESC, total DESC, department ASC
      `,
      [datasetId]
    );

    const jobRoleQuery = mapping.job_role
      ? pool.query(
          `
          SELECT
            job_role,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
            COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
            ROUND(
              (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
              2
            )::float AS attrition_rate
          FROM attrition_records
          WHERE dataset_id = $1 AND job_role IS NOT NULL
          GROUP BY job_role
          ORDER BY total DESC, job_role ASC
          `,
          [datasetId]
        )
      : Promise.resolve({ rows: [] });

    const ageBandQuery = mapping.age
      ? pool.query(
          `
          SELECT
            age_band,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
            COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
            ROUND(
              (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
              2
            )::float AS attrition_rate
          FROM (
            SELECT
              attrition,
              CASE
                WHEN age < 25 THEN 'Under 25'
                WHEN age BETWEEN 25 AND 34 THEN '25–34'
                WHEN age BETWEEN 35 AND 44 THEN '35–44'
                WHEN age BETWEEN 45 AND 54 THEN '45–54'
                ELSE '55+'
              END AS age_band,
              CASE
                WHEN age < 25 THEN 1
                WHEN age BETWEEN 25 AND 34 THEN 2
                WHEN age BETWEEN 35 AND 44 THEN 3
                WHEN age BETWEEN 45 AND 54 THEN 4
                ELSE 5
              END AS band_order
            FROM attrition_records
            WHERE dataset_id = $1 AND age IS NOT NULL
          ) sub
          GROUP BY age_band, band_order
          ORDER BY band_order ASC
          `,
          [datasetId]
        )
      : Promise.resolve({ rows: [] });

    const experienceBandQuery = mapping.years_at_company
      ? pool.query(
          `
          SELECT
            exp_band,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
            COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
            ROUND(
              (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
              2
            )::float AS attrition_rate
          FROM (
            SELECT
              attrition,
              CASE
                WHEN years_at_company < 2 THEN '< 2 yrs'
                WHEN years_at_company <= 5 THEN '2–5 yrs'
                WHEN years_at_company <= 10 THEN '6–10 yrs'
                ELSE '10+ yrs'
              END AS exp_band,
              CASE
                WHEN years_at_company < 2 THEN 1
                WHEN years_at_company <= 5 THEN 2
                WHEN years_at_company <= 10 THEN 3
                ELSE 4
              END AS band_order
            FROM attrition_records
            WHERE dataset_id = $1 AND years_at_company IS NOT NULL
          ) sub
          GROUP BY exp_band, band_order
          ORDER BY band_order ASC
          `,
          [datasetId]
        )
      : Promise.resolve({ rows: [] });

    const satisfactionQuery = mapping.job_satisfaction
      ? pool.query(
          `
          SELECT
            job_satisfaction AS level,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
            COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
            ROUND(
              (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
              2
            )::float AS attrition_rate
          FROM attrition_records
          WHERE dataset_id = $1 AND job_satisfaction IS NOT NULL
          GROUP BY job_satisfaction
          ORDER BY job_satisfaction ASC
          `,
          [datasetId]
        )
      : Promise.resolve({ rows: [] });

    const workLifeQuery = mapping.work_life_balance
      ? pool.query(
          `
          SELECT
            work_life_balance AS level,
            COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE attrition = 'Yes')::int AS left_count,
            COUNT(*) FILTER (WHERE attrition = 'No')::int AS stayed_count,
            ROUND(
              (COUNT(*) FILTER (WHERE attrition = 'Yes')::numeric / NULLIF(COUNT(*), 0)) * 100,
              2
            )::float AS attrition_rate
          FROM attrition_records
          WHERE dataset_id = $1 AND work_life_balance IS NOT NULL
          GROUP BY work_life_balance
          ORDER BY work_life_balance ASC
          `,
          [datasetId]
        )
      : Promise.resolve({ rows: [] });

    // Sanitized non-PII preview (explicitly omits raw_record and employee_ref)
    const previewQuery = pool.query(
      `
      SELECT
        row_number,
        department,
        job_role,
        attrition,
        age,
        years_at_company,
        job_satisfaction,
        work_life_balance,
        monthly_income,
        over_time
      FROM attrition_records
      WHERE dataset_id = $1
      ORDER BY row_number ASC
      LIMIT 20
      `,
      [datasetId]
    );

    const [
      overviewRes,
      departmentRes,
      jobRoleRes,
      ageBandRes,
      experienceBandRes,
      satisfactionRes,
      workLifeRes,
      previewRes,
    ] = await Promise.all([
      overviewQuery,
      departmentQuery,
      jobRoleQuery,
      ageBandQuery,
      experienceBandQuery,
      satisfactionQuery,
      workLifeQuery,
      previewQuery,
    ]);

    const ov = overviewRes.rows[0] || {
      total_employees: 0,
      employees_left: 0,
      employees_stayed: 0,
    };

    const attritionRate =
      ov.total_employees > 0
        ? Number(((ov.employees_left / ov.total_employees) * 100).toFixed(2))
        : null;

    return res.status(200).json({
      dataset,
      overview: {
        totalEmployees: ov.total_employees,
        employeesLeft: ov.employees_left,
        employeesStayed: ov.employees_stayed,
        attritionRate,
      },
      byDepartment: departmentRes.rows.map((r) => ({
        department: r.department,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      byJobRole: jobRoleRes.rows.map((r) => ({
        jobRole: r.job_role,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      byAgeBand: ageBandRes.rows.map((r) => ({
        band: r.age_band,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      byExperienceBand: experienceBandRes.rows.map((r) => ({
        band: r.exp_band,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      byJobSatisfaction: satisfactionRes.rows.map((r) => ({
        level: `Level ${r.level}`,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      byWorkLifeBalance: workLifeRes.rows.map((r) => ({
        level: `Level ${r.level}`,
        total: r.total,
        left: r.left_count,
        stayed: r.stayed_count,
        attritionRate: r.attrition_rate,
      })),
      previewRows: previewRes.rows,
    });
  } catch (error) {
    console.error("Get attrition analytics error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

/**
 * DELETE /api/attrition/datasets/:id
 * Deletes an uploaded dataset owned by the authenticated Mentor; cascades to attrition_records.
 */
const deleteAttritionDataset = async (req, res) => {
  try {
    const datasetId = Number(req.params.id);
    if (!Number.isInteger(datasetId) || datasetId <= 0) {
      return res.status(400).json({ message: "Invalid dataset ID." });
    }

    const result = await pool.query(
      `
      DELETE FROM attrition_datasets
      WHERE id = $1 AND uploaded_by = $2
      RETURNING id, file_name
      `,
      [datasetId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Dataset not found." });
    }

    return res.status(200).json({
      message: "Dataset deleted successfully.",
      deletedId: result.rows[0].id,
    });
  } catch (error) {
    console.error("Delete attrition dataset error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  uploadAttritionDataset,
  listAttritionDatasets,
  getAttritionDatasetAnalytics,
  deleteAttritionDataset,
  insertRecordsInBatches,
};
