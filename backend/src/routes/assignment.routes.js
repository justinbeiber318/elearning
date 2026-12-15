const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');

// Student routes
router.get('/student/:userId', assignmentController.getStudentAssignments);
router.get('/:assignmentId/student/:userId', assignmentController.getAssignmentDetail);
router.post('/:assignmentId/student/:userId/submit', assignmentController.submitAssignment);

// Get results
router.get('/:assignmentId/results/:userId', assignmentController.getStudentAssignments);

// Mentor/Admin routes
router.post('/create', assignmentController.createAssignment);
router.get('/:assignmentId/submissions', assignmentController.getAssignmentSubmissions);
router.put('/:submissionId/grade', assignmentController.gradeSubmission);

module.exports = router;
