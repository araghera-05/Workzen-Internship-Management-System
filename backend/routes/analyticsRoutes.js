const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getWorkforceAnalytics } = require("../controllers/analyticsController");

router.get("/workforce", authMiddleware, getWorkforceAnalytics);

module.exports = router;
