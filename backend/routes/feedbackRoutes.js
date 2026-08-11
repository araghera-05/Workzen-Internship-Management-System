const express = require("express");

const router =
  express.Router();

const authMiddleware =
  require("../middleware/authMiddleware");

const {
  getFeedbacks,
  addFeedback,
  updateFeedback,
  deleteFeedback,
} = require(
  "../controllers/feedbackController"
);

router.get(
  "/",
  authMiddleware,
  getFeedbacks
);

router.post(
  "/",
  authMiddleware,
  addFeedback
);

router.put(
  "/:id",
  authMiddleware,
  updateFeedback
);

router.delete(
  "/:id",
  authMiddleware,
  deleteFeedback
);

module.exports = router;