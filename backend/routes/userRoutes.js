const express = require("express");

const router = express.Router();

const authMiddleware =
  require("../middleware/authMiddleware");

const {
  getInterns,
} = require("../controllers/userController");

router.get(
  "/interns",
  authMiddleware,
  getInterns
);

module.exports = router;