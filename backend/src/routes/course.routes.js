const express = require("express");
const router = express.Router();
const courseController = require("../controllers/course.controller");

router.get("/", courseController.getAllCourses);
router.get("/student/:userId", courseController.getStudentCourses);
router.get("/student/:userId/progress", courseController.getStudentCourseProgress);
router.post("/", courseController.createCourse);

module.exports = router;