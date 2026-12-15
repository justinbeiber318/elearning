const express = require("express");
const router = express.Router();
const lessonController = require("../controllers/lesson.controller");

router.get("/course/:courseId", lessonController.getLessonsByCourse);
router.post("/:lessonId/complete", lessonController.completeLesson);
router.get("/:lessonId", lessonController.getLessonById);
router.post("/session/end", lessonController.endLessonSession);

module.exports = router;