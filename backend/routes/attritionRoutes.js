const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  requireMentor,
  handleAttritionUpload,
} = require("../middleware/attritionUploadMiddleware");
const {
  uploadAttritionDataset,
  listAttritionDatasets,
  getAttritionDatasetAnalytics,
  deleteAttritionDataset,
} = require("../controllers/attritionController");

// Enforce JWT authentication and Mentor role BEFORE Multer processes file uploads
router.post(
  "/upload",
  authMiddleware,
  requireMentor,
  handleAttritionUpload,
  uploadAttritionDataset
);

router.get("/datasets", authMiddleware, requireMentor, listAttritionDatasets);
router.get(
  "/datasets/:id",
  authMiddleware,
  requireMentor,
  getAttritionDatasetAnalytics
);
router.delete(
  "/datasets/:id",
  authMiddleware,
  requireMentor,
  deleteAttritionDataset
);

module.exports = router;
