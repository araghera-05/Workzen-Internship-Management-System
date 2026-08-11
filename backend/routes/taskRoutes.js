const express = require("express");

const router = express.Router();

const authMiddleware =
  require("../middleware/authMiddleware");

const {
  getTasks,
  addTask,
  deleteTask,
  updateTask,
} = require("../controllers/taskController");

router.get(
  "/",
  authMiddleware,
  getTasks
);

router.post(
  "/",
  authMiddleware,
  addTask
);

router.delete(
  "/:id",
  authMiddleware,
  deleteTask
);

router.put(
  "/:id",
  authMiddleware,
  updateTask
);

module.exports = router;