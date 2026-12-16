const path = require("path");
const multer = require("multer");

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set([".csv", ".xlsx"]);

const ALLOWED_MIME_TYPES = new Set([
  "text/csv",
  "application/csv",
  "text/plain",
  "application/vnd.ms-excel", // Some Windows browsers send this for .csv
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/octet-stream",
]);

/**
 * Ensures only verified Mentors can proceed before Multer touches the upload stream.
 */
const requireMentor = (req, res, next) => {
  if (!req.user || req.user.role !== "Mentor") {
    return res.status(403).json({
      message: "Forbidden. Only Mentors can access Employee Attrition Intelligence.",
    });
  }
  return next();
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
    fields: 2,
    parts: 3,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();

    if (ext === ".xls") {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          "Legacy .xls format is not supported for security reasons. Please upload a .xlsx or .csv file."
        )
      );
    }

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          "Unsupported file type. Only .csv and .xlsx files are accepted."
        )
      );
    }

    if (file.mimetype && !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          `Unsupported MIME type (${file.mimetype}). Only CSV and XLSX files are allowed.`
        )
      );
    }

    return cb(null, true);
  },
});

/**
 * Wraps single-file Multer upload to enforce safe error responses and handle aborted requests.
 */
const handleAttritionUpload = (req, res, next) => {
  let aborted = false;

  req.on("aborted", () => {
    aborted = true;
  });

  upload.single("file")(req, res, (err) => {
    if (aborted || res.headersSent) {
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "File exceeds the 5 MB maximum upload size limit.",
        });
      }

      if (
        err.code === "LIMIT_FILE_COUNT" ||
        err.code === "LIMIT_PART_COUNT" ||
        err.code === "LIMIT_FIELD_COUNT"
      ) {
        return res.status(400).json({
          message: "Upload rejected: only a single file part is permitted.",
        });
      }

      return res.status(400).json({
        message: err.field || err.message || "Invalid file upload request.",
      });
    }

    if (err) {
      return res.status(400).json({
        message: err.message || "File upload failed.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a CSV or XLSX file to upload.",
      });
    }

    return next();
  });
};

module.exports = {
  MAX_FILE_SIZE_BYTES,
  requireMentor,
  handleAttritionUpload,
};
