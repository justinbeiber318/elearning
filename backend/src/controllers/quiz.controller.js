const pool = require('../config/db');

// GET all quizzes for a student
const getStudentQuizzes = async (req, res) => {
  try {
    const { userId } = req.params;
    const query = `
      SELECT q.*, c.title as course_title, 
             COUNT(qa.id) as total_questions,
             MAX(qattempt.score) as best_score,
             (SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = q.id AND student_id = $1) as attempts_count
      FROM quizzes q
      JOIN courses c ON q.course_id = c.id
      LEFT JOIN quiz_questions qa ON q.id = qa.quiz_id
      LEFT JOIN quiz_attempts qattempt ON q.id = qattempt.quiz_id AND qattempt.student_id = $1
      WHERE q.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      )
      GROUP BY q.id, c.id, c.title
      ORDER BY q.start_date DESC
    `;
    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
};

// GET quiz details with questions
const getQuizDetail = async (req, res) => {
  try {
    const { quizId } = req.params;
    const query = `
      SELECT q.*, c.title as course_title
      FROM quizzes q
      JOIN courses c ON q.course_id = c.id
      WHERE q.id = $1
    `;
    const quizResult = await pool.query(query, [quizId]);
    
    if (quizResult.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const questionsQuery = `
      SELECT qq.*, 
             array_agg(
               json_build_object('id', qqo.id, 'option_order', qqo.option_order, 'option_text', qqo.option_text, 'is_correct', qqo.is_correct)
               ORDER BY qqo.option_order
             ) as options
      FROM quiz_questions qq
      LEFT JOIN quiz_question_options qqo ON qq.id = qqo.question_id
      WHERE qq.quiz_id = $1
      GROUP BY qq.id
      ORDER BY qq.question_order
    `;
    const questionsResult = await pool.query(questionsQuery, [quizId]);
    
    res.json({
      quiz: quizResult.rows[0],
      questions: questionsResult.rows
    });
  } catch (error) {
    console.error('Error fetching quiz detail:', error);
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
};

// START quiz attempt
const startQuizAttempt = async (req, res) => {
  try {
    const { quizId, userId } = req.params;
    
    const query = `
      INSERT INTO quiz_attempts (quiz_id, student_id, status)
      VALUES ($1, $2, 'in_progress')
      RETURNING *
    `;
    const result = await pool.query(query, [quizId, userId]);
    res.status(201).json({ message: 'Quiz attempt started', attempt: result.rows[0] });
  } catch (error) {
    console.error('Error starting quiz attempt:', error);
    res.status(500).json({ error: 'Failed to start quiz' });
  }
};

// SUBMIT quiz answers
const submitQuizAnswers = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body; // Array of { question_id, answer_text, selected_option_id }

    // Get attempt details
    const attemptQuery = `SELECT * FROM quiz_attempts WHERE id = $1`;
    const attemptResult = await pool.query(attemptQuery, [attemptId]);
    const attempt = attemptResult.rows[0];

    // Insert answers
    let totalScore = 0;
    for (const answer of answers) {
      const { question_id, answer_text, selected_option_id } = answer;

      // Get question details
      const questionQuery = `SELECT * FROM quiz_questions WHERE id = $1`;
      const questionResult = await pool.query(questionQuery, [question_id]);
      const question = questionResult.rows[0];

      let is_correct = false;
      let points_earned = 0;

      if (selected_option_id) {
        // Check if selected option is correct
        const optionQuery = `SELECT is_correct FROM quiz_question_options WHERE id = $1`;
        const optionResult = await pool.query(optionQuery, [selected_option_id]);
        if (optionResult.rows.length > 0) {
          is_correct = optionResult.rows[0].is_correct;
          if (is_correct) {
            points_earned = question.points;
            totalScore += points_earned;
          }
        }
      }

      const insertQuery = `
        INSERT INTO quiz_answers (attempt_id, question_id, answer_text, selected_option_id, is_correct, points_earned)
        VALUES ($1, $2, $3, $4, $5, $6)
      `;
      await pool.query(insertQuery, [attemptId, question_id, answer_text, selected_option_id, is_correct, points_earned]);
    }

    // Update attempt with score
    const updateQuery = `
      UPDATE quiz_attempts 
      SET score = $1, end_time = CURRENT_TIMESTAMP, status = 'completed'
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(updateQuery, [totalScore, attemptId]);
    
    res.json({ message: 'Quiz submitted', attempt: result.rows[0], score: totalScore });
  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
};

// GET quiz results for student
const getQuizResults = async (req, res) => {
  try {
    const { quizId, userId } = req.params;
    const query = `
      SELECT qa.*, qa.score, qa.end_time, qa.status,
             q.max_score, q.passing_score
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      WHERE qa.quiz_id = $1 AND qa.student_id = $2
      ORDER BY qa.start_time DESC
    `;
    const result = await pool.query(query, [quizId, userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching quiz results:', error);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
};

// CREATE new quiz (mentor/admin)
const createQuiz = async (req, res) => {
  try {
    const { courseId, lessonId, title, description, duration_minutes, passing_score, max_score, start_date, end_date, createdById } = req.body;
    
    const query = `
      INSERT INTO quizzes (course_id, lesson_id, title, description, duration_minutes, passing_score, max_score, start_date, end_date, created_by, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'active')
      RETURNING *
    `;
    const result = await pool.query(query, [courseId, lessonId, title, description, duration_minutes, passing_score, max_score, start_date, end_date, createdById]);
    res.status(201).json({ message: 'Quiz created', quiz: result.rows[0] });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ error: 'Failed to create quiz' });
  }
};

// ADD question to quiz
const addQuizQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { question_order, question_text, question_type, points, options } = req.body;

    const questionQuery = `
      INSERT INTO quiz_questions (quiz_id, question_order, question_text, question_type, points)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const questionResult = await pool.query(questionQuery, [quizId, question_order, question_text, question_type, points]);
    const question = questionResult.rows[0];

    // Add options
    if (options && options.length > 0) {
      for (const option of options) {
        const optionQuery = `
          INSERT INTO quiz_question_options (question_id, option_order, option_text, is_correct)
          VALUES ($1, $2, $3, $4)
        `;
        await pool.query(optionQuery, [question.id, option.option_order, option.option_text, option.is_correct]);
      }
    }

    res.status(201).json({ message: 'Question added', question });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({ error: 'Failed to add question' });
  }
};

module.exports = {
  getStudentQuizzes,
  getQuizDetail,
  startQuizAttempt,
  submitQuizAnswers,
  getQuizResults,
  createQuiz,
  addQuizQuestion
};
