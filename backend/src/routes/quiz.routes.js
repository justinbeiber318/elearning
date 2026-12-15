const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quiz.controller');

// Student routes
router.get('/student/:userId', quizController.getStudentQuizzes);
router.get('/:quizId/detail', quizController.getQuizDetail);
router.post('/:quizId/student/:userId/start', quizController.startQuizAttempt);
router.post('/:attemptId/submit', quizController.submitQuizAnswers);
router.get('/:quizId/results/:userId', quizController.getQuizResults);

// Mentor/Admin routes
router.post('/create', quizController.createQuiz);
router.post('/:quizId/question', quizController.addQuizQuestion);

module.exports = router;
