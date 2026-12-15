const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');

const uploadDirectory = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
      callback(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowedExtensions = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|png|jpe?g)$/i;
    if (!allowedExtensions.test(path.extname(file.originalname))) {
      return callback(new Error('Unsupported file type'));
    }
    return callback(null, true);
  },
});

const handleUpload = (req, res, next) => {
  upload.single('file')(req, res, (error) => {
    if (error) {
      return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: error.message });
    }
    return next();
  });
};

// Student routes
router.get('/student/:userId', assignmentController.getStudentAssignments);
router.get('/:assignmentId/student/:userId', assignmentController.getAssignmentDetail);
router.post('/:assignmentId/student/:userId/submit', handleUpload, assignmentController.submitAssignment);

// Get results
router.get('/:assignmentId/results/:userId', assignmentController.getStudentAssignments);

// Mentor/Admin routes
router.post('/create', assignmentController.createAssignment);
router.get('/mentor/:mentorId/submissions', assignmentController.getMentorSubmissions);
router.get('/:assignmentId/submissions', assignmentController.getAssignmentSubmissions);
router.put('/:submissionId/grade', assignmentController.gradeSubmission);

module.exports = router;
