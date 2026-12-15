const express = require("express");
const router = express.Router();

const {
  getAdminActivity,
  getRecentActivities,
  getRiskStudents,
  getRiskSummary,
  getPredictionHistory,
} = require("../controllers/analytics.controller");

router.get("/admin/activity", getAdminActivity);
router.get("/admin/recent-activities", getRecentActivities);
router.get("/risk-students", getRiskStudents);
router.get("/predict-risk", getRiskStudents);
router.get("/risk-summary", getRiskSummary);
router.get("/prediction-history", getPredictionHistory);

module.exports = router;