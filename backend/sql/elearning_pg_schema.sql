-- PostgreSQL schema cho phan elearning.
-- Khong gom du lieu seed.

SET client_encoding = 'UTF8';

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_role_check CHECK (role IN ('student', 'mentor', 'admin'))
);

CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  course_code VARCHAR(100) UNIQUE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  category VARCHAR(100) NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  level VARCHAR(100) NOT NULL DEFAULT '',
  duration VARCHAR(100) NOT NULL DEFAULT '',
  lessons_count INT NOT NULL DEFAULT 0,
  students_count INT NOT NULL DEFAULT 0,
  rating NUMERIC(3,1) NOT NULL DEFAULT 0,
  image TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  preview_video TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lessons (
  id SERIAL PRIMARY KEY,
  lesson_code VARCHAR(100) NOT NULL UNIQUE,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  duration VARCHAR(50) NOT NULL DEFAULT '',
  video_url TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  lesson_order INT NOT NULL,
  has_practice BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT lessons_course_order_unique UNIQUE (course_id, lesson_order)
);

CREATE TABLE IF NOT EXISTS lesson_sections (
  id SERIAL PRIMARY KEY,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  section_order INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  section_type VARCHAR(20) NOT NULL DEFAULT 'text',
  content TEXT NOT NULL DEFAULT '',
  media_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT lesson_sections_type_check CHECK (section_type IN ('text', 'video', 'code', 'callout')),
  CONSTRAINT lesson_sections_order_unique UNIQUE (lesson_id, section_order)
);

CREATE TABLE IF NOT EXISTS lesson_prerequisites (
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prerequisite_lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT lesson_prerequisites_pk PRIMARY KEY (lesson_id, prerequisite_lesson_id),
  CONSTRAINT lesson_prerequisites_not_self CHECK (lesson_id <> prerequisite_lesson_id)
);

CREATE TABLE IF NOT EXISTS lesson_practices (
  id SERIAL PRIMARY KEY,
  lesson_id INT NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
  language VARCHAR(50) NOT NULL DEFAULT 'text',
  starter_code TEXT NOT NULL DEFAULT '',
  expected_keyword TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS practice_test_cases (
  id SERIAL PRIMARY KEY,
  practice_id INT NOT NULL REFERENCES lesson_practices(id) ON DELETE CASCADE,
  case_order INT NOT NULL DEFAULT 1,
  input_text TEXT NOT NULL DEFAULT '',
  expected_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS login_logs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  login_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mentor_student_assignments (
  id SERIAL PRIMARY KEY,
  mentor_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  note TEXT NOT NULL DEFAULT '',
  CONSTRAINT mentor_student_assignments_status_check CHECK (status IN ('active', 'paused', 'completed')),
  CONSTRAINT mentor_student_assignments_unique UNIQUE (mentor_id, student_id, course_id)
);

CREATE TABLE IF NOT EXISTS mentor_activity_logs (
  id SERIAL PRIMARY KEY,
  mentor_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id INT NULL REFERENCES users(id) ON DELETE SET NULL,
  course_id INT NULL REFERENCES courses(id) ON DELETE SET NULL,
  activity_type VARCHAR(30) NOT NULL,
  title VARCHAR(255) NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  duration_minutes INT NOT NULL DEFAULT 0,
  activity_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  metadata_json TEXT,
  CONSTRAINT mentor_activity_logs_type_check CHECK (
    activity_type IN (
      'mentoring_session',
      'code_review',
      'feedback',
      'student_followup',
      'curriculum_update',
      'qa_support'
    )
  )
);

CREATE TABLE IF NOT EXISTS lesson_sessions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP NULL,
  duration_seconds DOUBLE PRECISION NULL
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  completed_at TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT lesson_progress_status_check CHECK (status IN ('in_progress', 'completed')),
  CONSTRAINT lesson_progress_user_lesson_unique UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS lesson_submissions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  submitted_code TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'failed',
  result_message TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT lesson_submissions_status_check CHECK (status IN ('passed', 'failed', 'pending')),
  CONSTRAINT lesson_submissions_user_lesson_unique UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS student_predictions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prediction_date DATE NOT NULL,
  risk_score INT NOT NULL DEFAULT 0,
  risk_level VARCHAR(20) NOT NULL DEFAULT 'Thap',
  reasons_json TEXT,
  recommended_action TEXT,
  inactive_days INT NOT NULL DEFAULT 0,
  login_count INT NOT NULL DEFAULT 0,
  login_7d INT NOT NULL DEFAULT 0,
  session_count INT NOT NULL DEFAULT 0,
  session_7d INT NOT NULL DEFAULT 0,
  total_learning_time INT NOT NULL DEFAULT 0,
  learning_time_7d INT NOT NULL DEFAULT 0,
  submission_count INT NOT NULL DEFAULT 0,
  passed_count INT NOT NULL DEFAULT 0,
  failed_count INT NOT NULL DEFAULT 0,
  completion_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  predicted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT student_predictions_level_check CHECK (risk_level IN ('Thap', 'Trung binh', 'Cao')),
  CONSTRAINT student_predictions_user_date_unique UNIQUE (user_id, prediction_date)
);

CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_practice_test_cases_practice_id ON practice_test_cases(practice_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON login_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_login_time ON login_logs(login_time);
CREATE INDEX IF NOT EXISTS idx_mentor_student_assignments_mentor_id ON mentor_student_assignments(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_student_assignments_student_id ON mentor_student_assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_mentor_activity_logs_mentor_id ON mentor_activity_logs(mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_activity_logs_activity_time ON mentor_activity_logs(activity_time);
CREATE INDEX IF NOT EXISTS idx_lesson_sessions_user_id ON lesson_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_sessions_lesson_id ON lesson_sessions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_sections_lesson_order ON lesson_sections(lesson_id, section_order);
CREATE INDEX IF NOT EXISTS idx_lesson_prerequisites_prerequisite ON lesson_prerequisites(prerequisite_lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_status ON lesson_progress(user_id, status);
CREATE INDEX IF NOT EXISTS idx_lesson_submissions_lesson_id ON lesson_submissions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_student_predictions_prediction_date ON student_predictions(prediction_date);

-- ============================================================================
-- NEW FEATURE TABLES: Assignments, Quizzes, Notifications, Calendar, Forum
-- ============================================================================

-- ASSIGNMENTS/HOMEWORK TABLE
CREATE TABLE IF NOT EXISTS assignments (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id INT NULL REFERENCES lessons(id) ON DELETE SET NULL,
  mentor_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  file_url TEXT,
  due_date TIMESTAMP NOT NULL,
  max_score INT NOT NULL DEFAULT 100,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT assignments_status_check CHECK (status IN ('draft', 'active', 'closed'))
);

-- ASSIGNMENT SUBMISSIONS
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id SERIAL PRIMARY KEY,
  assignment_id INT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  submitted_code TEXT,
  submitted_file_url TEXT,
  submission_notes TEXT DEFAULT '',
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  score INT,
  feedback TEXT,
  graded_at TIMESTAMP,
  graded_by INT REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'submitted',
  CONSTRAINT assignment_submissions_status_check CHECK (status IN ('draft', 'submitted', 'graded', 'returned')),
  CONSTRAINT assignment_submissions_unique UNIQUE (assignment_id, student_id)
);

-- QUIZZES/TESTS TABLE
CREATE TABLE IF NOT EXISTS quizzes (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id INT NULL REFERENCES lessons(id) ON DELETE SET NULL,
  created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  total_questions INT NOT NULL DEFAULT 0,
  duration_minutes INT NOT NULL DEFAULT 30,
  passing_score INT NOT NULL DEFAULT 70,
  max_score INT NOT NULL DEFAULT 100,
  show_results BOOLEAN NOT NULL DEFAULT TRUE,
  allow_review BOOLEAN NOT NULL DEFAULT TRUE,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT quizzes_status_check CHECK (status IN ('draft', 'active', 'closed'))
);

-- QUIZ QUESTIONS
CREATE TABLE IF NOT EXISTS quiz_questions (
  id SERIAL PRIMARY KEY,
  quiz_id INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_order INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(20) NOT NULL DEFAULT 'multiple_choice',
  points INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT quiz_questions_type_check CHECK (question_type IN ('multiple_choice', 'true_false', 'short_answer', 'essay'))
);

-- QUIZ QUESTION OPTIONS
CREATE TABLE IF NOT EXISTS quiz_question_options (
  id SERIAL PRIMARY KEY,
  question_id INT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  option_order INT NOT NULL,
  option_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- QUIZ ATTEMPTS
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id SERIAL PRIMARY KEY,
  quiz_id INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP,
  score INT,
  total_score INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  CONSTRAINT quiz_attempts_status_check CHECK (status IN ('in_progress', 'completed', 'abandoned'))
);

-- QUIZ ANSWERS
CREATE TABLE IF NOT EXISTS quiz_answers (
  id SERIAL PRIMARY KEY,
  attempt_id INT NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  question_id INT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  answer_text TEXT,
  selected_option_id INT REFERENCES quiz_question_options(id) ON DELETE SET NULL,
  is_correct BOOLEAN,
  points_earned INT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_id INT REFERENCES users(id) ON DELETE SET NULL,
  course_id INT REFERENCES courses(id) ON DELETE SET NULL,
  notification_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  related_id INT,
  related_type VARCHAR(50),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP
);

-- CALENDAR/SCHEDULE EVENTS
CREATE TABLE IF NOT EXISTS calendar_events (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  event_type VARCHAR(50) NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  location VARCHAR(255),
  is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT calendar_events_type_check CHECK (event_type IN ('class', 'assignment', 'quiz', 'exam', 'deadline', 'other'))
);

-- STUDENT CALENDAR REMINDERS
CREATE TABLE IF NOT EXISTS calendar_reminders (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES calendar_events(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reminder_time TIMESTAMP NOT NULL,
  is_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- DISCUSSION FORUM - THREADS
CREATE TABLE IF NOT EXISTS forum_threads (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100),
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_closed BOOLEAN NOT NULL DEFAULT FALSE,
  views INT NOT NULL DEFAULT 0,
  replies_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_reply_at TIMESTAMP
);

-- DISCUSSION FORUM - REPLIES
CREATE TABLE IF NOT EXISTS forum_replies (
  id SERIAL PRIMARY KEY,
  thread_id INT NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
  created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_reply_id INT REFERENCES forum_replies(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_helpful BOOLEAN NOT NULL DEFAULT FALSE,
  likes_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- FORUM LIKES
CREATE TABLE IF NOT EXISTS forum_reply_likes (
  id SERIAL PRIMARY KEY,
  reply_id INT NOT NULL REFERENCES forum_replies(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT forum_reply_likes_unique UNIQUE (reply_id, user_id)
);

-- CREATE INDEXES FOR NEW TABLES
CREATE INDEX IF NOT EXISTS idx_assignments_course_id ON assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_assignments_mentor_id ON assignments(mentor_id);
CREATE INDEX IF NOT EXISTS idx_assignments_due_date ON assignments(due_date);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment_id ON assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_student_id ON assignment_submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_submitted_at ON assignment_submissions(submitted_at);
CREATE INDEX IF NOT EXISTS idx_quizzes_course_id ON quizzes(course_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_start_date ON quizzes(start_date);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_id ON quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_answers_attempt_id ON quiz_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_calendar_events_course_id ON calendar_events(course_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start_date ON calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_calendar_reminders_event_id ON calendar_reminders(event_id);
CREATE INDEX IF NOT EXISTS idx_calendar_reminders_student_id ON calendar_reminders(student_id);
CREATE INDEX IF NOT EXISTS idx_forum_threads_course_id ON forum_threads(course_id);
CREATE INDEX IF NOT EXISTS idx_forum_threads_created_at ON forum_threads(created_at);
CREATE INDEX IF NOT EXISTS idx_forum_replies_thread_id ON forum_replies(thread_id);
CREATE INDEX IF NOT EXISTS idx_forum_replies_created_by ON forum_replies(created_by);
CREATE INDEX IF NOT EXISTS idx_forum_reply_likes_reply_id ON forum_reply_likes(reply_id);
