const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAttendance,
  addAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");

router.get(
  "/",
  authMiddleware,
  getAttendance
);

router.post(
  "/",
  authMiddleware,
  addAttendance
);

router.delete(
  "/:id",
  authMiddleware,
  deleteAttendance
);

module.exports = router;