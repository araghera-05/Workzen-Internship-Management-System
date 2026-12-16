const { parse: parseCsv } = require("csv-parse/sync");
const readExcelModule = require("read-excel-file/node");

const readSheet = readExcelModule.readSheet || readExcelModule.default || readExcelModule;

const MAX_ROWS = 10000;
const MAX_ZIP_ENTRIES = 200;
const MAX_ZIP_UNCOMPRESSED_BYTES = 25 * 1024 * 1024; // 25 MB uncompressed cap
const MAX_SINGLE_ENTRY_BYTES = 20 * 1024 * 1024; // 20 MB per XML entry

const HEADER_ALIASES = {
  attrition: "attrition",
  department: "department",
  dept: "department",
  jobrole: "job_role",
  role: "job_role",
  designation: "job_role",
  position: "job_role",
  employeenumber: "employee_ref",
  employeeid: "employee_ref",
  empid: "employee_ref",
  empnumber: "employee_ref",
  age: "age",
  yearsatcompany: "years_at_company",
  totalworkingyears: "years_at_company",
  experience: "years_at_company",
  tenure: "years_at_company",
  yearsexperience: "years_at_company",
  jobsatisfaction: "job_satisfaction",
  satisfaction: "job_satisfaction",
  worklifebalance: "work_life_balance",
  wlb: "work_life_balance",
  monthlyincome: "monthly_income",
  income: "monthly_income",
  salary: "monthly_income",
  overtime: "over_time",
};

const OPTIONAL_TRACKED_FIELDS = [
  "employee_ref",
  "job_role",
  "age",
  "years_at_company",
  "job_satisfaction",
  "work_life_balance",
  "monthly_income",
  "over_time",
];

class DatasetValidationError extends Error {
  constructor(message, details = [], statusCode = 422) {
    super(message);
    this.name = "DatasetValidationError";
    this.details = details;
    this.statusCode = statusCode;
  }
}

const normalizeHeader = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const isEmptyCell = (value) =>
  value === null || value === undefined || String(value).trim() === "";

const isFormulaString = (value) => {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  // Reject Excel/CSV formula prefixes (=, +, @, or non-numeric leading -)
  if (/^[=+@]/.test(trimmed)) return true;
  if (/^-/.test(trimmed) && Number.isNaN(Number(trimmed))) return true;
  return false;
};

/**
 * Inspects an XLSX ZIP archive using unzipper-esm's central directory parser
 * before passing the buffer to read-excel-file. Enforces entry count,
 * path traversal, compression ratio, uncompressed size, and OOXML structure checks.
 */
const inspectXlsxArchive = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    throw new DatasetValidationError(
      "Uploaded file is empty or corrupted.",
      [],
      400
    );
  }

  // Must start with ZIP local file header signature (PK\x03\x04)
  if (
    buffer[0] !== 0x50 ||
    buffer[1] !== 0x4b ||
    buffer[2] !== 0x03 ||
    buffer[3] !== 0x04
  ) {
    throw new DatasetValidationError(
      "Invalid XLSX file content. The file does not contain a valid ZIP/OOXML workbook.",
      [],
      400
    );
  }

  let directory;
  try {
    const { Open } = await import("unzipper-esm");
    directory = await Open.buffer(buffer);
  } catch {
    throw new DatasetValidationError(
      "Malformed or corrupted XLSX archive. Unable to read workbook directory.",
      [],
      400
    );
  }

  const entries = Array.isArray(directory?.files) ? directory.files : [];
  if (entries.length === 0) {
    throw new DatasetValidationError(
      "XLSX archive contains no entries.",
      [],
      400
    );
  }

  if (entries.length > MAX_ZIP_ENTRIES) {
    throw new DatasetValidationError(
      `XLSX archive contains too many entries (${entries.length}). Maximum allowed is ${MAX_ZIP_ENTRIES}.`,
      [],
      422
    );
  }

  let totalUncompressedBytes = 0;
  const entryPaths = new Set();

  for (const entry of entries) {
    const entryPath = String(entry.path || "");
    if (
      entryPath.includes("..") ||
      entryPath.startsWith("/") ||
      entryPath.startsWith("\\")
    ) {
      throw new DatasetValidationError(
        "XLSX archive contains unsafe entry paths.",
        [],
        400
      );
    }

    const uncompressedSize = Number(entry.uncompressedSize || 0);
    const compressedSize = Number(entry.compressedSize || 0);

    if (
      !Number.isFinite(uncompressedSize) ||
      uncompressedSize < 0 ||
      uncompressedSize > MAX_SINGLE_ENTRY_BYTES
    ) {
      throw new DatasetValidationError(
        "XLSX archive contains an oversized XML entry exceeding safety limits.",
        [],
        422
      );
    }

    // Flag suspicious extreme compression ratios typical of ZIP bombs
    if (
      uncompressedSize > 1024 * 1024 &&
      (compressedSize <= 0 || uncompressedSize / compressedSize > 100)
    ) {
      throw new DatasetValidationError(
        "XLSX archive failed compression safety checks (excessive expansion ratio).",
        [],
        422
      );
    }

    totalUncompressedBytes += uncompressedSize;
    if (totalUncompressedBytes > MAX_ZIP_UNCOMPRESSED_BYTES) {
      throw new DatasetValidationError(
        "XLSX decompressed content exceeds the 25 MB safety limit.",
        [],
        422
      );
    }

    entryPaths.add(entryPath.toLowerCase());
  }

  if (
    !entryPaths.has("[content_types].xml") ||
    !entryPaths.has("xl/workbook.xml")
  ) {
    throw new DatasetValidationError(
      "Uploaded ZIP file is not a valid XLSX spreadsheet (missing workbook metadata).",
      [],
      400
    );
  }
};

/**
 * Parses an XLSX buffer into a 2D array of raw cell rows after archive security checks.
 */
const parseXlsxBuffer = async (buffer) => {
  await inspectXlsxArchive(buffer);

  let rows;
  try {
    rows = await readSheet(buffer);
  } catch {
    throw new DatasetValidationError(
      "Unable to parse XLSX worksheet. Ensure the file is an unencrypted, valid .xlsx workbook.",
      [],
      400
    );
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new DatasetValidationError("The uploaded XLSX sheet is empty.", [], 422);
  }

  return rows;
};

/**
 * Parses a CSV buffer into a 2D array of raw cell rows after content sanity checks.
 */
const parseCsvBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new DatasetValidationError("Uploaded CSV file is empty.", [], 400);
  }

  // Reject binary payloads disguised as .csv (null bytes, ZIP/PDF headers)
  if (
    buffer.includes(0) ||
    (buffer[0] === 0x50 && buffer[1] === 0x4b) ||
    buffer.slice(0, 4).toString("ascii") === "%PDF"
  ) {
    throw new DatasetValidationError(
      "Invalid CSV file content. Binary files cannot be uploaded as CSV.",
      [],
      400
    );
  }

  let text = buffer.toString("utf8");
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  if (!text.trim()) {
    throw new DatasetValidationError("Uploaded CSV file is empty.", [], 422);
  }

  let rows;
  try {
    rows = parseCsv(text, {
      bom: true,
      skip_empty_lines: true,
      relax_column_count: false,
      max_record_size: 65536,
    });
  } catch (err) {
    throw new DatasetValidationError(
      `Malformed CSV file: ${err.message}`,
      [],
      400
    );
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new DatasetValidationError("Uploaded CSV file contains no rows.", [], 422);
  }

  return rows;
};

const parseStrictInteger = (value, min, max, fieldLabel, rowNumber, errors) => {
  if (isEmptyCell(value)) return null;
  if (isFormulaString(value)) {
    errors.push(`Row ${rowNumber}: ${fieldLabel} cannot contain a spreadsheet formula.`);
    return null;
  }

  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(num) || num < min || num > max) {
    errors.push(
      `Row ${rowNumber}: ${fieldLabel} must be a whole number between ${min} and ${max} (received "${value}").`
    );
    return null;
  }

  return num;
};

const parseStrictNumber = (value, min, max, fieldLabel, rowNumber, errors) => {
  if (isEmptyCell(value)) return null;
  if (isFormulaString(value)) {
    errors.push(`Row ${rowNumber}: ${fieldLabel} cannot contain a spreadsheet formula.`);
    return null;
  }

  const num = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < min || (max !== null && num > max)) {
    errors.push(
      `Row ${rowNumber}: ${fieldLabel} must be a valid number ${
        max !== null ? `between ${min} and ${max}` : `>= ${min}`
      } (received "${value}").`
    );
    return null;
  }

  return num;
};

/**
 * Validates and transforms parsed 2D rows into normalized attrition records
 * and data-quality diagnostics without silently altering invalid input.
 */
const validateAndTransformDataset = (rows) => {
  const rawHeaderRow = rows[0] || [];
  const originalColumns = rawHeaderRow.map((cell) => String(cell ?? "").trim());

  if (originalColumns.length === 0 || originalColumns.every((col) => col === "")) {
    throw new DatasetValidationError(
      "Dataset header row is missing or empty.",
      [],
      422
    );
  }

  const dataRows = rows.slice(1).filter((row) =>
    Array.isArray(row) && row.some((cell) => !isEmptyCell(cell))
  );

  if (dataRows.length === 0) {
    throw new DatasetValidationError(
      "Dataset contains a header row but no employee data rows.",
      [],
      422
    );
  }

  if (dataRows.length > MAX_ROWS) {
    throw new DatasetValidationError(
      `Dataset exceeds the maximum limit of ${MAX_ROWS.toLocaleString()} rows (found ${dataRows.length.toLocaleString()}).`,
      [],
      422
    );
  }

  // Detect duplicate or ambiguous headers
  const seenExactHeaders = new Set();
  const duplicateHeaders = [];
  const canonicalToIndex = new Map();
  const canonicalToOriginals = new Map();
  const columnMapping = {};

  originalColumns.forEach((origName, idx) => {
    if (!origName) {
      throw new DatasetValidationError(
        `Column #${idx + 1} has an empty header name. All columns must be named.`,
        [],
        422
      );
    }

    const lowerExact = origName.toLowerCase();
    if (seenExactHeaders.has(lowerExact)) {
      duplicateHeaders.push(origName);
    }
    seenExactHeaders.add(lowerExact);

    const normalized = normalizeHeader(origName);
    const canonical = HEADER_ALIASES[normalized];
    if (canonical) {
      if (!canonicalToOriginals.has(canonical)) {
        canonicalToOriginals.set(canonical, []);
      }
      canonicalToOriginals.get(canonical).push(origName);
      if (!canonicalToIndex.has(canonical)) {
        canonicalToIndex.set(canonical, idx);
        columnMapping[canonical] = origName;
      }
    }
  });

  if (duplicateHeaders.length > 0) {
    throw new DatasetValidationError(
      `Duplicate column headers detected: ${duplicateHeaders.join(", ")}. Rename or remove duplicate columns.`,
      [],
      422
    );
  }

  const ambiguousErrors = [];
  for (const [canonical, origList] of canonicalToOriginals.entries()) {
    if (origList.length > 1) {
      ambiguousErrors.push(
        `Ambiguous columns for "${canonical}": ${origList.join(" & ")}`
      );
    }
  }

  if (ambiguousErrors.length > 0) {
    throw new DatasetValidationError(
      "Ambiguous column headers detected. Only one column may map to each supported field.",
      ambiguousErrors,
      422
    );
  }

  // Enforce required columns
  const missingRequired = [];
  if (!canonicalToIndex.has("attrition")) missingRequired.push("Attrition");
  if (!canonicalToIndex.has("department")) missingRequired.push("Department");

  if (missingRequired.length > 0) {
    throw new DatasetValidationError(
      `Missing required column(s): ${missingRequired.join(", ")}. Required columns are Attrition and Department.`,
      [`Detected headers: ${originalColumns.join(", ")}`],
      422
    );
  }

  // Validate rows & track missing values and duplicates
  const validationErrors = [];
  const columnMissingCounts = {};
  originalColumns.forEach((col) => {
    columnMissingCounts[col] = 0;
  });

  const employeeIdRowMap = new Map();
  const rowSignatureMap = new Map();
  const records = [];

  for (let i = 0; i < dataRows.length; i += 1) {
    const rawRow = dataRows[i];
    const rowNumber = i + 2; // 1-indexed spreadsheet row (row 1 = header)

    // Preserve parsed cell values keyed by original column headers
    const rawRecord = {};
    originalColumns.forEach((colName, colIdx) => {
      const cellValue = colIdx < rawRow.length ? rawRow[colIdx] : null;
      if (isEmptyCell(cellValue)) {
        columnMissingCounts[colName] += 1;
        rawRecord[colName] = null;
      } else {
        rawRecord[colName] =
          cellValue instanceof Date ? cellValue.toISOString() : cellValue;
      }
    });

    const getField = (canonical) => {
      const idx = canonicalToIndex.get(canonical);
      if (idx === undefined) return undefined;
      return idx < rawRow.length ? rawRow[idx] : null;
    };

    // Required: Attrition ('Yes' | 'No')
    const rawAttrition = getField("attrition");
    let attrition = null;
    if (isEmptyCell(rawAttrition)) {
      validationErrors.push(`Row ${rowNumber}: Attrition value is missing.`);
    } else if (isFormulaString(rawAttrition)) {
      validationErrors.push(
        `Row ${rowNumber}: Attrition cannot contain a spreadsheet formula.`
      );
    } else {
      const normalizedAttr = String(rawAttrition).trim().toLowerCase();
      if (normalizedAttr === "yes") attrition = "Yes";
      else if (normalizedAttr === "no") attrition = "No";
      else {
        validationErrors.push(
          `Row ${rowNumber}: Invalid Attrition value "${rawAttrition}". Expected "Yes" or "No".`
        );
      }
    }

    // Required: Department (non-empty string)
    const rawDepartment = getField("department");
    let department = null;
    if (isEmptyCell(rawDepartment)) {
      validationErrors.push(`Row ${rowNumber}: Department value is missing.`);
    } else if (isFormulaString(rawDepartment)) {
      validationErrors.push(
        `Row ${rowNumber}: Department cannot contain a spreadsheet formula.`
      );
    } else {
      department = String(rawDepartment).trim();
    }

    // Optional fields
    const rawEmployeeRef = getField("employee_ref");
    let employeeRef = null;
    if (!isEmptyCell(rawEmployeeRef)) {
      if (isFormulaString(rawEmployeeRef)) {
        validationErrors.push(
          `Row ${rowNumber}: Employee ID cannot contain a spreadsheet formula.`
        );
      } else {
        employeeRef = String(rawEmployeeRef).trim();
      }
    }

    const rawJobRole = getField("job_role");
    let jobRole = null;
    if (!isEmptyCell(rawJobRole)) {
      if (isFormulaString(rawJobRole)) {
        validationErrors.push(
          `Row ${rowNumber}: Job Role cannot contain a spreadsheet formula.`
        );
      } else {
        jobRole = String(rawJobRole).trim();
      }
    }

    const age = parseStrictInteger(
      getField("age"),
      14,
      100,
      "Age",
      rowNumber,
      validationErrors
    );
    const yearsAtCompany = parseStrictNumber(
      getField("years_at_company"),
      0,
      80,
      "YearsAtCompany",
      rowNumber,
      validationErrors
    );
    const jobSatisfaction = parseStrictInteger(
      getField("job_satisfaction"),
      1,
      5,
      "JobSatisfaction",
      rowNumber,
      validationErrors
    );
    const workLifeBalance = parseStrictInteger(
      getField("work_life_balance"),
      1,
      5,
      "WorkLifeBalance",
      rowNumber,
      validationErrors
    );
    const monthlyIncome = parseStrictNumber(
      getField("monthly_income"),
      0,
      null,
      "MonthlyIncome",
      rowNumber,
      validationErrors
    );

    const rawOverTime = getField("over_time");
    let overTime = null;
    if (!isEmptyCell(rawOverTime)) {
      if (isFormulaString(rawOverTime)) {
        validationErrors.push(
          `Row ${rowNumber}: OverTime cannot contain a spreadsheet formula.`
        );
      } else {
        const normalizedOt = String(rawOverTime).trim().toLowerCase();
        if (normalizedOt === "yes") overTime = "Yes";
        else if (normalizedOt === "no") overTime = "No";
        else {
          validationErrors.push(
            `Row ${rowNumber}: Invalid OverTime value "${rawOverTime}". Expected "Yes" or "No".`
          );
        }
      }
    }

    // Duplicate Employee ID tracking
    if (employeeRef) {
      const idKey = employeeRef.toLowerCase();
      if (!employeeIdRowMap.has(idKey)) {
        employeeIdRowMap.set(idKey, []);
      }
      employeeIdRowMap.get(idKey).push(rowNumber);
    }

    // Identical Duplicate Row tracking across normalized row values
    const normalizedRowSignature = JSON.stringify(
      originalColumns.map((col) => {
        const val = rawRecord[col];
        return val === null ? null : String(val).trim();
      })
    );
    if (!rowSignatureMap.has(normalizedRowSignature)) {
      rowSignatureMap.set(normalizedRowSignature, []);
    }
    rowSignatureMap.get(normalizedRowSignature).push(rowNumber);

    records.push({
      rowNumber,
      employeeRef,
      department,
      jobRole,
      attrition,
      age,
      yearsAtCompany,
      jobSatisfaction,
      workLifeBalance,
      monthlyIncome,
      overTime,
      rawRecord,
    });
  }

  if (validationErrors.length > 0) {
    throw new DatasetValidationError(
      `Dataset validation failed with ${validationErrors.length} error(s). Fix the highlighted rows and re-upload.`,
      validationErrors.slice(0, 50),
      422
    );
  }

  // Compute extra duplicate counts beyond first occurrence + all affected row numbers
  let duplicateEmployeeIdExtraCount = 0;
  const duplicateEmployeeIdRowsSet = new Set();
  for (const rowList of employeeIdRowMap.values()) {
    if (rowList.length > 1) {
      duplicateEmployeeIdExtraCount += rowList.length - 1;
      rowList.forEach((rn) => duplicateEmployeeIdRowsSet.add(rn));
    }
  }

  let identicalDuplicateExtraCount = 0;
  const identicalDuplicateRowsSet = new Set();
  for (const rowList of rowSignatureMap.values()) {
    if (rowList.length > 1) {
      identicalDuplicateExtraCount += rowList.length - 1;
      rowList.forEach((rn) => identicalDuplicateRowsSet.add(rn));
    }
  }

  const duplicateSummary = {
    hasEmployeeIdColumn: canonicalToIndex.has("employee_ref"),
    duplicateEmployeeIdExtraCount,
    duplicateEmployeeIdAffectedRows: Array.from(duplicateEmployeeIdRowsSet).sort(
      (a, b) => a - b
    ),
    identicalDuplicateExtraCount,
    identicalDuplicateAffectedRows: Array.from(identicalDuplicateRowsSet).sort(
      (a, b) => a - b
    ),
    disclosure:
      "Duplicate records are preserved and included in analytics calculations.",
  };

  // Track only mapped optional columns that actually have missing values or data
  const mappedOptionalColumns = OPTIONAL_TRACKED_FIELDS.filter((f) =>
    canonicalToIndex.has(f)
  );

  return {
    totalRows: records.length,
    originalColumns,
    columnMapping,
    mappedOptionalColumns,
    columnMissingCounts,
    duplicateSummary,
    records,
  };
};

module.exports = {
  DatasetValidationError,
  MAX_ROWS,
  parseCsvBuffer,
  parseXlsxBuffer,
  validateAndTransformDataset,
};
