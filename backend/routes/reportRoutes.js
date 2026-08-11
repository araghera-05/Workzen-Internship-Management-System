const express = require("express");

const router = express.Router();

const authMiddleware =
  require("../middleware/authMiddleware");

const {
  getReports,
  addReport,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

router.get(
  "/",
  authMiddleware,
  getReports
);

router.post(
  "/",
  authMiddleware,
  addReport
);

router.delete(
  "/:id",
  authMiddleware,
  deleteReport
);
router.put(
  "/:id",
  authMiddleware,
  updateReport
);
module.exports = router;