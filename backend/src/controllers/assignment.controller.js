const pool = require('../config/db');

// GET all assignments for a student's courses
const getStudentAssignments = async (req, res) => {
  try {
    const { userId } = req.params;
    const query = `
      SELECT a.*, c.title as course_title, 
             asub.id as submission_id, asub.status as submission_status, asub.score
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = $1
      WHERE a.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      ) OR a.course_id IN (
        SELECT DISTINCT course_id FROM lesson_submissions ls 
        JOIN lessons l ON ls.lesson_id = l.id 
        WHERE ls.user_id = $1
      )
      ORDER BY a.due_date ASC
    `;
    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
};

// GET assignment details with submission info
const getAssignmentDetail = async (req, res) => {
  try {
    const { assignmentId, userId } = req.params;
    const query = `
      SELECT a.*, c.title as course_title,
             asub.id as submission_id, asub.submitted_code, asub.submitted_file_url, 
             asub.submission_notes, asub.status as submission_status, asub.score, asub.feedback, asub.submitted_at
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = $2
      WHERE a.id = $1
    `;
    const result = await pool.query(query, [assignmentId, userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assignment not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching assignment detail:', error);
    res.status(500).json({ error: 'Failed to fetch assignment' });
  }
};

// SUBMIT assignment
const submitAssignment = async (req, res) => {
  try {
    const { assignmentId, userId } = req.params;
    const { submitted_code, submitted_file_url, submission_notes } = req.body;

    // Check if submission already exists
    const checkQuery = `
      SELECT id FROM assignment_submissions 
      WHERE assignment_id = $1 AND student_id = $2
    `;
    const checkResult = await pool.query(checkQuery, [assignmentId, userId]);

    if (checkResult.rows.length > 0) {
      // Update existing submission
      const updateQuery = `
        UPDATE assignment_submissions 
        SET submitted_code = $1, submitted_file_url = $2, submission_notes = $3, submitted_at = CURRENT_TIMESTAMP, status = 'submitted'
        WHERE assignment_id = $4 AND student_id = $5
        RETURNING *
      `;
      const updateResult = await pool.query(updateQuery, [submitted_code, submitted_file_url, submission_notes, assignmentId, userId]);
      res.json({ message: 'Assignment updated', submission: updateResult.rows[0] });
    } else {
      // Create new submission
      const insertQuery = `
        INSERT INTO assignment_submissions (assignment_id, student_id, submitted_code, submitted_file_url, submission_notes, status)
        VALUES ($1, $2, $3, $4, $5, 'submitted')
        RETURNING *
      `;
      const insertResult = await pool.query(insertQuery, [assignmentId, userId, submitted_code, submitted_file_url, submission_notes]);
      res.status(201).json({ message: 'Assignment submitted', submission: insertResult.rows[0] });
    }
  } catch (error) {
    console.error('Error submitting assignment:', error);
    res.status(500).json({ error: 'Failed to submit assignment' });
  }
};

// GET assignment submissions for mentor/teacher (grading)
const getAssignmentSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const query = `
      SELECT asub.*, u.full_name, u.email
      FROM assignment_submissions asub
      JOIN users u ON asub.student_id = u.id
      WHERE asub.assignment_id = $1
      ORDER BY asub.submitted_at DESC
    `;
    const result = await pool.query(query, [assignmentId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
};

// GRADE assignment submission
const gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback, gradedById } = req.body;
    
    const query = `
      UPDATE assignment_submissions 
      SET score = $1, feedback = $2, graded_by = $3, graded_at = CURRENT_TIMESTAMP, status = 'graded'
      WHERE id = $4
      RETURNING *
    `;
    const result = await pool.query(query, [score, feedback, gradedById, submissionId]);
    res.json({ message: 'Assignment graded', submission: result.rows[0] });
  } catch (error) {
    console.error('Error grading submission:', error);
    res.status(500).json({ error: 'Failed to grade submission' });
  }
};

// CREATE new assignment (mentor/admin)
const createAssignment = async (req, res) => {
  try {
    const { courseId, lessonId, title, description, instructions, file_url, due_date, max_score, mentorId } = req.body;
    
    const query = `
      INSERT INTO assignments (course_id, lesson_id, mentor_id, title, description, instructions, file_url, due_date, max_score, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
      RETURNING *
    `;
    const result = await pool.query(query, [courseId, lessonId, mentorId, title, description, instructions, file_url, due_date, max_score]);
    res.status(201).json({ message: 'Assignment created', assignment: result.rows[0] });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ error: 'Failed to create assignment' });
  }
};

module.exports = {
  getStudentAssignments,
  getAssignmentDetail,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  createAssignment
};
