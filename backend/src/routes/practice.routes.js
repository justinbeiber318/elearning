const express = require("express");
const router = express.Router();
const practiceController = require("../controllers/practice.controller");

router.get("/:lessonId", practiceController.getLessonPractice);
router.get("/:lessonId/submission/:userId", practiceController.getSubmissionByLessonAndUser);
router.post("/:lessonId/check", practiceController.checkPractice);

module.exports = router;