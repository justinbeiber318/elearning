-- Reset va seed du lieu cho PostgreSQL / pgAdmin.
-- Script nay se DROP va CREATE lai cac bang lien quan trong schema public.
SET client_encoding = 'UTF8';
BEGIN;

-- Drop new feature tables first (with cascade)
DROP TABLE IF EXISTS forum_reply_likes CASCADE;
DROP TABLE IF EXISTS forum_replies CASCADE;
DROP TABLE IF EXISTS forum_threads CASCADE;
DROP TABLE IF EXISTS calendar_reminders CASCADE;
DROP TABLE IF EXISTS calendar_events CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS quiz_answers CASCADE;
DROP TABLE IF EXISTS quiz_attempts CASCADE;
DROP TABLE IF EXISTS quiz_question_options CASCADE;
DROP TABLE IF EXISTS quiz_questions CASCADE;
DROP TABLE IF EXISTS quizzes CASCADE;
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;

-- Drop existing tables
DROP TABLE IF EXISTS mentor_activity_logs CASCADE;
DROP TABLE IF EXISTS mentor_student_assignments CASCADE;
DROP TABLE IF EXISTS practice_test_cases CASCADE;
DROP TABLE IF EXISTS lesson_practices CASCADE;
DROP TABLE IF EXISTS lesson_submissions CASCADE;
DROP TABLE IF EXISTS lesson_sessions CASCADE;
DROP TABLE IF EXISTS student_predictions CASCADE;
DROP TABLE IF EXISTS lessons CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS login_logs CASCADE;
DROP TABLE IF EXISTS users CASCADE;
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_role_check CHECK (role IN ('student', 'mentor', 'admin'))
);
CREATE TABLE courses (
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
CREATE TABLE lessons (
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
CREATE TABLE lesson_practices (
  id SERIAL PRIMARY KEY,
  lesson_id INT NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
  language VARCHAR(50) NOT NULL DEFAULT 'text',
  starter_code TEXT NOT NULL DEFAULT '',
  expected_keyword TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE practice_test_cases (
  id SERIAL PRIMARY KEY,
  practice_id INT NOT NULL REFERENCES lesson_practices(id) ON DELETE CASCADE,
  case_order INT NOT NULL DEFAULT 1,
  input_text TEXT NOT NULL DEFAULT '',
  expected_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE login_logs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  login_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE mentor_student_assignments (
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
CREATE TABLE mentor_activity_logs (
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
CREATE TABLE lesson_sessions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP NULL,
  duration_seconds DOUBLE PRECISION NULL
);
CREATE TABLE lesson_submissions (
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
CREATE TABLE student_predictions (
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

-- ============================================================================
-- NEW FEATURE TABLES: Assignments + Forum (Student pages)
-- ============================================================================

CREATE TABLE assignments (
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

CREATE TABLE assignment_submissions (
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

CREATE TABLE forum_threads (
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

CREATE TABLE forum_replies (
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

CREATE TABLE forum_reply_likes (
  id SERIAL PRIMARY KEY,
  reply_id INT NOT NULL REFERENCES forum_replies(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT forum_reply_likes_unique UNIQUE (reply_id, user_id)
);

CREATE INDEX idx_assignments_course_id ON assignments(course_id);
CREATE INDEX idx_assignments_mentor_id ON assignments(mentor_id);
CREATE INDEX idx_assignments_due_date ON assignments(due_date);
CREATE INDEX idx_assignment_submissions_assignment_id ON assignment_submissions(assignment_id);
CREATE INDEX idx_assignment_submissions_student_id ON assignment_submissions(student_id);
CREATE INDEX idx_assignment_submissions_submitted_at ON assignment_submissions(submitted_at);
CREATE INDEX idx_forum_threads_course_id ON forum_threads(course_id);
CREATE INDEX idx_forum_threads_created_at ON forum_threads(created_at);
CREATE INDEX idx_forum_replies_thread_id ON forum_replies(thread_id);
CREATE INDEX idx_forum_replies_created_by ON forum_replies(created_by);
CREATE INDEX idx_forum_reply_likes_reply_id ON forum_reply_likes(reply_id);

CREATE TABLE quizzes (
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

CREATE TABLE quiz_questions (
  id SERIAL PRIMARY KEY,
  quiz_id INT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_order INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(20) NOT NULL DEFAULT 'multiple_choice',
  points INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT quiz_questions_type_check CHECK (question_type IN ('multiple_choice', 'true_false', 'short_answer', 'essay'))
);

CREATE TABLE quiz_question_options (
  id SERIAL PRIMARY KEY,
  question_id INT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  option_order INT NOT NULL,
  option_text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quizzes_course_id ON quizzes(course_id);
CREATE INDEX idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);
CREATE INDEX idx_quiz_question_options_question_id ON quiz_question_options(question_id);
CREATE INDEX idx_lessons_course_id ON lessons(course_id);
CREATE INDEX idx_practice_test_cases_practice_id ON practice_test_cases(practice_id);
CREATE INDEX idx_login_logs_user_id ON login_logs(user_id);
CREATE INDEX idx_login_logs_login_time ON login_logs(login_time);
CREATE INDEX idx_mentor_student_assignments_mentor_id ON mentor_student_assignments(mentor_id);
CREATE INDEX idx_mentor_student_assignments_student_id ON mentor_student_assignments(student_id);
CREATE INDEX idx_mentor_activity_logs_mentor_id ON mentor_activity_logs(mentor_id);
CREATE INDEX idx_mentor_activity_logs_activity_time ON mentor_activity_logs(activity_time);
CREATE INDEX idx_lesson_sessions_user_id ON lesson_sessions(user_id);
CREATE INDEX idx_lesson_sessions_lesson_id ON lesson_sessions(lesson_id);
CREATE INDEX idx_lesson_submissions_lesson_id ON lesson_submissions(lesson_id);
CREATE INDEX idx_student_predictions_prediction_date ON student_predictions(prediction_date);
-- Demo users
INSERT INTO users (id, full_name, email, password, role, created_at)
VALUES
  (1, 'Admin Demo', 'admin@elearning.local', '123456', 'admin', NOW() - INTERVAL '18 months'),
  (2, 'Mentor Demo', 'mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '13 months'),
  (6, 'Tran Hoang Linh', 'linh.mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '11 months'),
  (7, 'Nguyen Quoc Viet', 'viet.mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '10 months'),
  (8, 'Pham Thu Trang', 'trang.mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '9 months'),
  (9, 'Do Anh Khoa', 'khoa.mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '15 months'),
  (10, 'Le Duc Minh', 'minh.mentor@elearning.local', '123456', 'mentor', NOW() - INTERVAL '8 months'),
  (3, 'Le Minh Huy', 'huy.student@elearning.local', '123456', 'student', NOW() - INTERVAL '4 months'),
  (4, 'Nguyen Bao An', 'an.student@elearning.local', '123456', 'student', NOW() - INTERVAL '3 months'),
  (5, 'Tran Gia Han', 'han.student@elearning.local', '123456', 'student', NOW() - INTERVAL '5 months'),
  (11, 'Pham Khanh Linh', 'linh.student@elearning.local', '123456', 'student', NOW() - INTERVAL '72 days'),
  (12, 'Hoang Duc Nam', 'nam.student@elearning.local', '123456', 'student', NOW() - INTERVAL '61 days'),
  (13, 'Bui Ngoc Mai', 'mai.student@elearning.local', '123456', 'student', NOW() - INTERVAL '49 days'),
  (14, 'Tran Quoc Bao', 'bao.student@elearning.local', '123456', 'student', NOW() - INTERVAL '41 days'),
  (15, 'Le Phuong Thao', 'thao.student@elearning.local', '123456', 'student', NOW() - INTERVAL '36 days'),
  (16, 'Vo Gia Khang', 'khang.student@elearning.local', '123456', 'student', NOW() - INTERVAL '28 days'),
  (17, 'Nguyen Tue Nhi', 'nhi.student@elearning.local', '123456', 'student', NOW() - INTERVAL '22 days'),
  (18, 'Pham Nhat Minh', 'nhatminh.student@elearning.local', '123456', 'student', NOW() - INTERVAL '14 days');
-- Courses
INSERT INTO courses (id, course_code, title, slug, category, price, level, duration, lessons_count, students_count, rating, image, description, preview_video)
VALUES
  (1, 'python-101', 'Python for Data Science', 'python-for-data-science', 'Development', 49, 'Cơ bản đến nâng cao', '18 giờ', 7, 1200, 4.8, '/assets/istockphoto-1284202542-612x612.jpg', 'Học Python từ cơ bản đến nâng cao, áp dụng vào phân tích dữ liệu và machine learning.', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-1-G_Media_NZj6LI5a9vc_003_480p.mp4'),
  (2, 'java-101', 'Java Core Programming', 'java-core-programming', 'Development', 59, 'Cơ bản đến trung cấp', '22 giờ', 8, 980, 4.7, 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80', 'Khóa học Java từ nền tảng đến lập trình hướng đối tượng, phù hợp cho người mới bắt đầu và học sinh, sinh viên.', 'https://www.w3schools.com/html/mov_bbb.mp4'),
  (3, 'cpp-101', 'C++ Programming Fundamentals', 'cpp-programming-fundamentals', 'Development', 55, 'Cơ bản đến trung cấp', '20 giờ', 7, 860, 4.6, '/assets/OIP.jpg', 'Khóa học C++ dành cho người mới bắt đầu, tập trung vào tư duy lập trình, cấu trúc điều khiển, hàm và thuật toán cơ bản.', '/assets/cpp-intro.mp4.mp4'),
  (4, 'html-101', 'HTML & CSS Fundamentals', 'html-css-fundamentals', 'Development', 45, 'Cơ bản đến trung cấp', '18 giờ', 7, 1100, 4.7, '/assets/html-course.jpg', 'Khóa học HTML & CSS dành cho người mới bắt đầu, giúp xây dựng giao diện web từ nền tảng đến responsive layout hiện đại.', '/assets/html-intro.mp4'),
  (5, 'javascript-101', 'JavaScript Fundamentals', 'javascript-fundamentals', 'Development', 52, 'Cơ bản đến trung cấp', '20 giờ', 8, 1350, 4.8, '/assets/javascript-course.jpg', 'Khóa học JavaScript giúp học sinh nắm vững cú pháp, biến, hàm, điều kiện, vòng lặp và thao tác với DOM.', '/assets/javascript-intro.mp4');
-- Mentor assignments
INSERT INTO mentor_student_assignments (id, mentor_id, student_id, course_id, assigned_at, status, note)
VALUES
  (1, 2, 3, 1, NOW() - INTERVAL '21 days', 'active', 'Theo doi Python va bai tap co ban.'),
  (2, 2, 5, 3, NOW() - INTERVAL '14 days', 'active', 'Can can thiep som vi hoc vien co risk cao.'),
  (3, 6, 4, 4, NOW() - INTERVAL '10 days', 'active', 'Tap trung form HTML va bo cuc CSS.'),
  (4, 6, 3, 5, NOW() - INTERVAL '8 days', 'active', 'Huong dan JavaScript can ban va DOM.'),
  (5, 7, 4, 2, NOW() - INTERVAL '16 days', 'active', 'Theo doi Java core va method.'),
  (6, 7, 5, 2, NOW() - INTERVAL '18 days', 'paused', 'Tam dung trong luc hoc vien mat tuong tac.'),
  (7, 2, 11, 1, NOW() - INTERVAL '12 days', 'active', 'Hoc vien theo kip lo trinh, can bo sung bai tap nang cao.'),
  (8, 2, 12, 1, NOW() - INTERVAL '24 days', 'completed', 'Da hoan thanh phan Python nhap mon va chuyen sang bai ung dung.'),
  (9, 6, 13, 4, NOW() - INTERVAL '11 days', 'active', 'Can luyen them semantic HTML va form validation.'),
  (10, 6, 15, 5, NOW() - INTERVAL '9 days', 'active', 'Tien do JS on dinh, dang chuyen sang function va DOM.'),
  (11, 7, 14, 2, NOW() - INTERVAL '13 days', 'active', 'Muc tieu chot vung loop, method va string.'),
  (12, 8, 15, 4, NOW() - INTERVAL '29 days', 'completed', 'Da chot xong HTML/CSS co ban, chi con review nhanh responsive.'),
  (13, 8, 17, 5, NOW() - INTERVAL '17 days', 'active', 'Can theo doi sat vi hoc vien mat nhip o bai dieu kien.'),
  (14, 8, 18, 4, NOW() - INTERVAL '7 days', 'active', 'Hoc vien tiep thu tot, co the day them semantic va layout.'),
  (15, 9, 18, 1, NOW() - INTERVAL '8 days', 'active', 'Theo doi Python can ban song song voi HTML.'),
  (16, 9, 13, 1, NOW() - INTERVAL '15 days', 'active', 'Can tap trung cu phap va bai tap bien, chuoi.'),
  (17, 10, 16, 3, NOW() - INTERVAL '26 days', 'active', 'Theo sat bai lap va ham vi hoc vien hoc cham.'),
  (18, 10, 17, 3, NOW() - INTERVAL '20 days', 'paused', 'Tam pause do hoc vien bo lo 2 lich mentor lien tiep.'),
  (19, 10, 14, 3, NOW() - INTERVAL '32 days', 'completed', 'Da xong phan C++ can ban, chi con review bai tong ket.'),
  (20, 10, 16, 2, NOW() - INTERVAL '18 days', 'active', 'Can bo sung typing va switch case trong Java.'),
  (21, 8, 11, 5, NOW() - INTERVAL '6 days', 'active', 'Day nhanh phan dieu kien va event co ban.'),
  (22, 9, 15, 1, NOW() - INTERVAL '5 days', 'active', 'Bo sung them Python de hoc vien mo rong tu duy logic.'),
  (23, 10, 18, 3, NOW() - INTERVAL '6 days', 'active', 'Hoc vien tiep thu nhanh, co the giao them bai if/else.');

-- Assignments (Student: Quan ly bai tap)
INSERT INTO assignments (id, course_id, lesson_id, mentor_id, title, description, instructions, file_url, due_date, max_score, status, created_at, updated_at)
VALUES
  (1, 1, 1, 2, 'Bai tap 1: Bien va kieu du lieu', 'On tap bien, kieu du lieu va input/output co ban.', 'Viet 5 vi du nho va giai thich. Nop file .txt hoac .md.', NULL, NOW() + INTERVAL '3 days', 10, 'active', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  (2, 5, 10, 2, 'Bai tap 2: DOM co ban', 'Thuc hanh querySelector, addEventListener va cap nhat UI.', 'Tao 1 trang todo list nho, co them/xoa task. Nop link GitHub.', NULL, NOW() + INTERVAL '6 days', 10, 'active', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
  (3, 1, 2, 2, 'Bai tap 3: Vong lap', 'Luyen tap for/while va xu ly mang.', 'Lam 10 bai nho ve vong lap + mang. Nop file solutions.js.', NULL, NOW() - INTERVAL '1 day', 10, 'active', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days');

INSERT INTO assignment_submissions (id, assignment_id, student_id, submitted_code, submitted_file_url, submission_notes, submitted_at, score, feedback, graded_at, graded_by, status)
VALUES
  (1, 1, 3, '/* Bai 1: vi du bien */\\nconst a = 1;\\nconsole.log(a);', NULL, 'Em nop bai som de mentor xem qua.', NOW() - INTERVAL '1 day', 9, 'Lam dung, trinh bay ro rang. Can viet them vi du ve string/boolean.', NOW() - INTERVAL '20 hours', 2, 'graded');

-- Forum (Student: Cong dong)
INSERT INTO forum_threads (id, course_id, created_by, title, description, category, is_pinned, is_closed, views, replies_count, created_at, updated_at, last_reply_at)
VALUES
  (1, 1, 3, 'Props va State: nen dung khi nao?', 'Minh dang bi roi, khi nao can lift state up va khi nao giu local?', 'general', TRUE, FALSE, 12, 2, NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
  (2, 5, 4, 'Cach to chuc folder project JS?', 'Moi nguoi share best practice to chuc folder cho du an nho vua.', 'tips', FALSE, FALSE, 7, 1, NOW() - INTERVAL '2 days', NOW() - INTERVAL '10 hours', NOW() - INTERVAL '10 hours');

INSERT INTO forum_replies (id, thread_id, created_by, parent_reply_id, content, is_helpful, likes_count, created_at, updated_at)
VALUES
  (1, 1, 2, NULL, 'State la du lieu thay doi theo thoi gian. Props dung de truyen du lieu xuong. Lift state khi nhieu component can chung mot nguon su that.', TRUE, 1, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  (2, 1, 4, NULL, 'Quy tac: giu local cho toi khi can share giua nhieu component thi moi lift.', FALSE, 0, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
  (3, 2, 6, NULL, 'Minh thuong chia theo feature, con UI chung de trong components/common. Quan trong la nhat quan.', FALSE, 1, NOW() - INTERVAL '10 hours', NOW() - INTERVAL '10 hours');

INSERT INTO forum_reply_likes (id, reply_id, user_id, created_at)
VALUES
  (1, 1, 3, NOW() - INTERVAL '36 hours'),
  (2, 3, 4, NOW() - INTERVAL '8 hours');

-- Quiz "Kiem tra nhanh" (Student: Bai kiem tra)
INSERT INTO quizzes (
  id, course_id, lesson_id, created_by, title, description, total_questions, duration_minutes, passing_score, max_score,
  show_results, allow_review, start_date, end_date, status, created_at
)
VALUES
  (
    1, 1, 1, 2,
    'Kiem tra nhanh: React Hooks',
    'On tap useState, useEffect va mot so best practices co ban.',
    6, 12, 70, 6,
    TRUE, TRUE,
    NOW() - INTERVAL '6 hours',
    NOW() + INTERVAL '2 days',
    'active',
    NOW() - INTERVAL '6 hours'
  );

INSERT INTO quiz_questions (id, quiz_id, question_order, question_text, question_type, points, created_at)
VALUES
  (1, 1, 1, 'Trong React, useState dung de lam gi?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours'),
  (2, 1, 2, 'useEffect se chay khi nao neu dependency array la []?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours'),
  (3, 1, 3, 'Vi sao can cleanup trong useEffect?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours'),
  (4, 1, 4, 'Khi nao nen lift state up?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours'),
  (5, 1, 5, 'Key trong list dung de lam gi?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours'),
  (6, 1, 6, 'Cap nhat state dua tren state truoc do nen dung cach nao?', 'multiple_choice', 1, NOW() - INTERVAL '6 hours');

INSERT INTO quiz_question_options (id, question_id, option_order, option_text, is_correct, created_at)
VALUES
  (1, 1, 1, 'Tao state va cap nhat state trong function component', TRUE, NOW() - INTERVAL '6 hours'),
  (2, 1, 2, 'Goi API thay cho fetch', FALSE, NOW() - INTERVAL '6 hours'),
  (3, 1, 3, 'Toi uu render nhu memo', FALSE, NOW() - INTERVAL '6 hours'),
  (4, 1, 4, 'Dieu huong route', FALSE, NOW() - INTERVAL '6 hours'),
  (5, 2, 1, 'Sau moi lan render', FALSE, NOW() - INTERVAL '6 hours'),
  (6, 2, 2, 'Chi chay 1 lan sau render dau tien', TRUE, NOW() - INTERVAL '6 hours'),
  (7, 2, 3, 'Chay truoc khi render', FALSE, NOW() - INTERVAL '6 hours'),
  (8, 2, 4, 'Chay khi bat ky state nao thay doi', FALSE, NOW() - INTERVAL '6 hours'),
  (9, 3, 1, 'De tang FPS', FALSE, NOW() - INTERVAL '6 hours'),
  (10, 3, 2, 'De tranh memory leak (unsubscribe, clearInterval, abort fetch...)', TRUE, NOW() - INTERVAL '6 hours'),
  (11, 3, 3, 'De doi theme', FALSE, NOW() - INTERVAL '6 hours'),
  (12, 3, 4, 'De tranh re-render hoan toan', FALSE, NOW() - INTERVAL '6 hours'),
  (13, 4, 1, 'Khi nhieu component can chung mot nguon du lieu', TRUE, NOW() - INTERVAL '6 hours'),
  (14, 4, 2, 'Khi muon dung CSS module', FALSE, NOW() - INTERVAL '6 hours'),
  (15, 4, 3, 'Khi muon render nhanh hon', FALSE, NOW() - INTERVAL '6 hours'),
  (16, 4, 4, 'Khi component co it props', FALSE, NOW() - INTERVAL '6 hours'),
  (17, 5, 1, 'Giup React nhan dien phan tu khi diff list de update dung', TRUE, NOW() - INTERVAL '6 hours'),
  (18, 5, 2, 'Doi mau UI', FALSE, NOW() - INTERVAL '6 hours'),
  (19, 5, 3, 'Bat strict mode', FALSE, NOW() - INTERVAL '6 hours'),
  (20, 5, 4, 'Tao id trong database', FALSE, NOW() - INTERVAL '6 hours'),
  (21, 6, 1, 'setCount(count + 1)', FALSE, NOW() - INTERVAL '6 hours'),
  (22, 6, 2, 'setCount((prev) => prev + 1)', TRUE, NOW() - INTERVAL '6 hours'),
  (23, 6, 3, 'count = count + 1', FALSE, NOW() - INTERVAL '6 hours'),
  (24, 6, 4, 'setCount(++count)', FALSE, NOW() - INTERVAL '6 hours');
-- Mentor activity logs
INSERT INTO mentor_activity_logs (id, mentor_id, student_id, course_id, activity_type, title, details, duration_minutes, activity_time, metadata_json)
VALUES
  (1, 2, 3, 1, 'mentoring_session', 'Mentoring Python variables va string', 'Review bai bien, cach dat ten va bai tap tong hop cho hoc vien Huy.', 95, NOW() - INTERVAL '11 hours', '{"channel":"google-meet","cohort":"python-starter"}'),
  (2, 2, 11, 1, 'code_review', 'Code review bai Python loop', 'Nhan xet cach dat bien, cau truc for va output formatting.', 55, NOW() - INTERVAL '2 days 4 hours', '{"severity":"medium"}'),
  (3, 2, 5, 3, 'student_followup', 'Follow-up hoc vien Gia Han cho lo trinh C++', 'Gui lich hoc bu va nhac hoc vien quay lai chuong re nhanh.', 20, NOW() - INTERVAL '1 day 6 hours', '{"trigger":"high-risk"}'),
  (4, 2, NULL, 1, 'curriculum_update', 'Cap nhat note lesson Python', 'Bo sung note cho bai bien, kieu so va danh sach bai tap tu luyen.', 45, NOW() - INTERVAL '5 days 3 hours', '{"scope":"course"}'),
  (5, 2, 12, 1, 'qa_support', 'Giai dap ve list va dictionary', 'Tra loi nhanh ve syntax va cach su dung nested object trong bai tap.', 25, NOW() - INTERVAL '6 days 2 hours', '{"priority":"normal"}'),
  (6, 6, 4, 4, 'feedback', 'Feedback bai form HTML', 'Chi ra loi label, required va cau truc form can sua.', 35, NOW() - INTERVAL '3 hours', '{"delivery":"comment"}'),
  (7, 6, 15, 5, 'mentoring_session', 'Mentoring JavaScript function va DOM', 'Huong dan function declaration, event click va cap nhat giao dien.', 80, NOW() - INTERVAL '22 hours', '{"channel":"offline"}'),
  (8, 6, 13, 4, 'qa_support', 'Hoi dap semantic HTML', 'Giai dap ve the section, article va cach dat alt cho hinh anh.', 30, NOW() - INTERVAL '2 days 2 hours', '{"priority":"normal"}'),
  (9, 6, NULL, 5, 'curriculum_update', 'Cap nhat checklist JavaScript beginner', 'Them rubric cho bai dieu kien, vong lap va xu ly su kien.', 55, NOW() - INTERVAL '4 days 5 hours', '{"scope":"rubric"}'),
  (10, 6, 3, 5, 'student_followup', 'Nhac hoc vien Huy nop bai DOM', 'Check tien do va hen lich review bai trong buoi toi.', 20, NOW() - INTERVAL '6 days 6 hours', '{"trigger":"late-submission"}'),
  (11, 7, 14, 2, 'mentoring_session', 'Buoi Java loop va method', 'Mentor truc tiep ve loop, method va bai tap tong ket cho Quoc Bao.', 90, NOW() - INTERVAL '8 hours', '{"format":"1:1"}'),
  (12, 7, 4, 2, 'code_review', 'Cham bai typing Java', 'Review bai ep kieu, note cac cho de mat du lieu.', 50, NOW() - INTERVAL '3 days 4 hours', '{"severity":"low"}'),
  (13, 7, 5, 2, 'student_followup', 'Theo doi hoc vien tam dung Java', 'Goi nhac hoc vien quay lai lo trinh va xep lich hoc lai.', 18, NOW() - INTERVAL '7 days 1 hour', '{"trigger":"paused-assignment"}'),
  (14, 7, 14, 2, 'feedback', 'Feedback bai method Java', 'Nhan xet phan tach ham, dat ten bien va thu tu xu ly logic.', 30, NOW() - INTERVAL '5 days 2 hours', '{"delivery":"notion"}'),
  (15, 8, 17, 5, 'mentoring_session', 'Mentoring JavaScript array methods', 'Huong dan map, filter va cach debug callback co ban.', 70, NOW() - INTERVAL '3 days 1 hour', '{"channel":"google-meet"}'),
  (16, 8, 18, 4, 'code_review', 'Review bai HTML semantic', 'Chi ra cac cho nen doi div sang section, article va nav.', 45, NOW() - INTERVAL '4 days 2 hours', '{"severity":"medium"}'),
  (17, 8, NULL, 4, 'curriculum_update', 'Cap nhat checklist HTML/CSS', 'Them rubric cho bai table, form va responsive co ban.', 40, NOW() - INTERVAL '8 days', '{"scope":"rubric"}'),
  (18, 8, 11, 5, 'qa_support', 'Giai dap dieu kien JavaScript', 'Tra loi ve if else, switch case va cach so sanh nghiem ngat.', 25, NOW() - INTERVAL '6 days 5 hours', '{"priority":"normal"}'),
  (19, 9, 18, 1, 'mentoring_session', 'Mentoring Python list comprehension', 'Hoc vien hoc nhanh, da tap bai map list sang list comprehension.', 85, NOW() - INTERVAL '20 hours', '{"channel":"zoom"}'),
  (20, 9, 13, 1, 'feedback', 'Feedback bai setup Python', 'Kiem tra moi truong, package va cach doc stack trace khi loi.', 30, NOW() - INTERVAL '2 days 5 hours', '{"delivery":"comment"}'),
  (21, 9, 15, 1, 'code_review', 'Review bai bien va toan tu Python', 'Nhan xet cach format output va yeu cau them test nho.', 45, NOW() - INTERVAL '1 day 3 hours', '{"severity":"low"}'),
  (22, 9, 13, 1, 'student_followup', 'Theo doi Mai sau buoi Python co ban', 'Nhac hoc vien luyen them bai string va gui bai truoc 20h.', 15, NOW() - INTERVAL '4 days 4 hours', '{"trigger":"practice-gap"}'),
  (23, 9, NULL, 1, 'curriculum_update', 'Tinh chinh lesson Python intro', 'Bo sung note ve path, IDE va bai tap cua lesson 2, 3.', 50, NOW() - INTERVAL '9 days 2 hours', '{"scope":"lesson-note"}'),
  (24, 10, 16, 3, 'mentoring_session', 'Mentoring C++ loop va function', 'Huong dan ve ham, tham so va bai tap tinh tong co ban.', 75, NOW() - INTERVAL '11 days 3 hours', '{"channel":"meet"}'),
  (25, 10, 14, 3, 'code_review', 'Review bai C++ re nhanh', 'Nhan xet cach dung if else va thieu cac edge case trong bai.', 40, NOW() - INTERVAL '12 days 2 hours', '{"severity":"medium"}'),
  (26, 10, 17, 3, 'feedback', 'Feedback bai pause assignment C++', 'Tong hop ly do dung hoc va de xuat lich hoc lai tuan sau.', 25, NOW() - INTERVAL '13 days 5 hours', '{"delivery":"call"}'),
  (27, 10, NULL, 3, 'curriculum_update', 'Cap nhat bai tap C++ fundamentals', 'Bo sung them 3 bai loop va 2 bai ham muc do co ban.', 60, NOW() - INTERVAL '16 days', '{"scope":"exercise"}');
-- Lessons
INSERT INTO lessons (id, lesson_code, course_id, title, duration, video_url, content, lesson_order, has_practice)
VALUES
  (1, 'python-lesson-1', 1, 'Giới thiệu ngôn ngữ lập trình Python', '18:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-1-G_Media_NZj6LI5a9vc_003_480p.mp4', 'Python là ngôn ngữ lập trình bậc cao, dễ học, cú pháp ngắn gọn và rất phổ biến trong nhiều lĩnh vực như AI, web, khoa học dữ liệu và tự động hóa.

Nội dung chính:
- Lịch sử hình thành của Python.
- Đặc điểm nổi bật: dễ học, đa nền tảng, thư viện phong phú.
- Ứng dụng thực tế của Python.
- Làm quen với công cụ lập trình Python.

Mục tiêu:
- Hiểu Python là gì.
- Biết lý do nên học Python.
- Nhận diện các lĩnh vực ứng dụng phổ biến của Python.', 1, FALSE),
  (2, 'python-lesson-2', 1, 'Cài đặt môi trường Python', '20:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-2-C_Media_jf-q_dG8WzI_003_480p.mp4', 'Bài học hướng dẫn cài đặt Python và công cụ soạn thảo để bắt đầu lập trình.

Nội dung chính:
- Tải Python tại python.org.
- Cài đặt Python và tích chọn "Add Python to PATH".
- Kiểm tra phiên bản bằng lệnh python --version.
- Cài đặt Sublime Text hoặc IDLE.
- Tạo file Python đầu tiên.

Mục tiêu:
- Biết cài Python đúng cách.
- Hiểu ý nghĩa của PATH.
- Sẵn sàng môi trường để viết và chạy chương trình.', 2, FALSE),
  (3, 'python-lesson-3', 1, 'Chạy file Python', '22:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-3-C_Media_QFxqY8qv42E_003_480p.mp4', 'Bài học giúp học sinh biết các cách chạy chương trình Python.

Nội dung chính:
- Phân biệt Interactive Mode và Script Mode.
- Chạy file bằng Command Prompt.
- Chạy file bằng Sublime Text với Ctrl + B.
- Chạy file bằng IDLE với F5.
- Xử lý lỗi PATH và lỗi sai đường dẫn.

Mục tiêu:
- Biết chạy file .py bằng nhiều cách.
- Hiểu quy trình viết, lưu và chạy chương trình.
- Làm quen với thao tác cơ bản trên môi trường lập trình.', 3, FALSE),
  (4, 'python-lesson-4', 1, 'Comment trong Python', '18:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-4-C_Media_t3dERE9T5yg_003_480p.mp4', 'Bài học giới thiệu ghi chú trong Python để giúp mã nguồn dễ hiểu hơn.

Nội dung chính:
- Comment một dòng bằng dấu #.
- Comment nhiều dòng bằng '''''' hoặc """.
- Ứng dụng của comment khi debug và giải thích mã.
- Quy tắc viết comment ngắn gọn, rõ ràng.

Mục tiêu:
- Biết sử dụng comment đúng cú pháp.
- Viết code có chú thích rõ ràng.
- Hiểu tầm quan trọng của comment trong lập trình.', 4, TRUE),
  (5, 'python-lesson-5', 1, 'Biến trong Python', '21:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-5-B_Media_8X9QZQZQZQ_003_480p.mp4', 'Bài học giúp học sinh hiểu biến là gì và cách sử dụng biến trong Python.

Nội dung chính:
- Khái niệm biến và phép gán.
- Khai báo và khởi tạo biến.
- Tính chất định kiểu động của Python.
- Quy tắc đặt tên biến.
- Gán nhiều biến trên cùng một dòng.

Mục tiêu:
- Khai báo biến đúng cú pháp.
- Đặt tên biến đúng chuẩn.
- Vận dụng biến vào các bài toán đơn giản.', 5, TRUE),
  (6, 'python-lesson-6', 1, 'Kiểu số trong Python', '24:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-6-K_Media_8X9QZQZQZQ_003_480p.mp4', 'Bài học giới thiệu các kiểu dữ liệu số trong Python.

Nội dung chính:
- Số nguyên int.
- Số thực float.
- Số phức complex.
- Toán tử số học: +, -, *, /, //, %, **.
- Dùng type() để kiểm tra kiểu dữ liệu.
- Giới thiệu Decimal để xử lý tính toán chính xác.

Mục tiêu:
- Phân biệt các kiểu số cơ bản.
- Sử dụng đúng toán tử số học.
- Hiểu sai số của float trong thực tế.', 6, TRUE),
  (7, 'python-lesson-7', 1, 'Kiểu chuỗi trong Python', '23:00', '/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-7-K_Media_8X9QZQZQZQ_003_480p.mp4', 'Bài học giúp học sinh làm quen với chuỗi trong Python.

Nội dung chính:
- Tạo chuỗi bằng nháy đơn, nháy kép, nháy ba.
- Escape sequence như \n, \t, \\, \".
- Raw string.
- Ghép chuỗi bằng +.
- Lặp chuỗi bằng *.
- Kiểm tra độ dài bằng len().

Mục tiêu:
- Biết tạo và hiển thị chuỗi đúng cú pháp.
- Xử lý được ký tự đặc biệt.
- Vận dụng chuỗi vào các bài toán hiển thị văn bản.', 7, TRUE),
  (8, 'java-lesson-1', 2, 'Tổng quan về ngôn ngữ lập trình Java', '25:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Java là ngôn ngữ lập trình hướng đối tượng, độc lập nền tảng và rất phổ biến trong phát triển phần mềm doanh nghiệp, Android và hệ thống lớn.

Nội dung chính:
- Lịch sử hình thành Java.
- Đặc điểm nổi bật: OOP, đa nền tảng, an toàn, mạnh mẽ.
- JVM và nguyên lý "Write Once, Run Anywhere".
- Lý do nên học Java.
- Tiềm năng nghề nghiệp và hệ sinh thái Java.

Mục tiêu:
- Hiểu Java là gì.
- Biết vì sao Java vẫn phổ biến.
- Nhận diện các lĩnh vực ứng dụng của Java.', 1, FALSE),
  (9, 'java-lesson-2', 2, 'Các khái niệm cơ bản trong Java', '35:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giới thiệu những khái niệm nền tảng để bắt đầu với Java.

Nội dung chính:
- Comment trong Java: //, /* */, /** */.
- Các kiểu dữ liệu nguyên thủy.
- Biến và quy tắc đặt tên.
- Ép kiểu dữ liệu.
- Phạm vi của biến: local, instance, static.

Mục tiêu:
- Hiểu cấu trúc cơ bản của chương trình Java.
- Khai báo biến đúng kiểu.
- Phân biệt các dạng comment và phạm vi biến.', 2, FALSE),
  (10, 'java-lesson-3', 2, 'Kiểu dữ liệu, biến và ép kiểu', '30:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học tập trung vào hệ thống kiểu dữ liệu của Java và cách làm việc với biến.

Nội dung chính:
- 8 kiểu dữ liệu nguyên thủy.
- Khai báo, gán giá trị cho biến.
- Ép kiểu ngầm định và tường minh.
- So sánh kiểu tĩnh của Java với kiểu động ở ngôn ngữ khác.

Mục tiêu:
- Chọn đúng kiểu dữ liệu.
- Hiểu khi nào cần ép kiểu.
- Tránh lỗi mất dữ liệu khi chuyển kiểu.', 3, TRUE),
  (11, 'java-lesson-4', 2, 'Toán tử trong Java', '32:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giúp học sinh sử dụng thành thạo toán tử trong Java.

Nội dung chính:
- Toán tử số học: +, -, *, /, %.
- Toán tử so sánh: ==, !=, >, <, >=, <=.
- Toán tử logic: &&, ||, !.
- Toán tử gán và gán kết hợp.
- Toán tử tăng giảm ++, --.
- Phân biệt i++ và ++i.

Mục tiêu:
- Viết biểu thức đúng cú pháp.
- Hiểu ưu tiên toán tử.
- Phân biệt hậu tố và tiền tố khi tăng biến.', 4, FALSE),
  (12, 'java-lesson-5', 2, 'Cấu trúc rẽ nhánh trong Java', '36:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giới thiệu cách điều khiển luồng chương trình bằng câu lệnh điều kiện.

Nội dung chính:
- Cấu trúc if.
- Cấu trúc if...else.
- Cấu trúc if...else if.
- Rẽ nhánh lồng nhau.
- Switch...case và vai trò của break.
- So sánh if...else với switch...case.

Mục tiêu:
- Biết lựa chọn cấu trúc rẽ nhánh phù hợp.
- Xây dựng điều kiện logic chính xác.
- Tránh lỗi thiếu break hoặc dùng sai điều kiện.', 5, FALSE),
  (13, 'java-lesson-6', 2, 'Vòng lặp trong Java', '34:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giúp học sinh làm chủ các cấu trúc lặp trong Java.

Nội dung chính:
- Vòng lặp for.
- Vòng lặp while.
- Vòng lặp do...while.
- Vòng lặp lồng nhau.
- Câu lệnh break và continue.
- Phòng tránh vòng lặp vô tận.

Mục tiêu:
- Biết dùng vòng lặp để tối ưu mã.
- Phân biệt các loại vòng lặp.
- Vận dụng vào các bài toán tính tổng, in mẫu, duyệt dữ liệu.', 6, FALSE),
  (14, 'java-lesson-7', 2, 'String trong Java', '38:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giới thiệu lớp String và các thao tác phổ biến trên chuỗi.

Nội dung chính:
- Khai báo và tạo chuỗi.
- Tính bất biến của String.
- So sánh == và equals().
- Các phương thức: length(), charAt(), substring(), replace(), trim().
- So sánh chuỗi và xử lý văn bản.
- Giới thiệu StringBuilder.

Mục tiêu:
- Hiểu String là đối tượng.
- So sánh chuỗi đúng cách.
- Xử lý văn bản cơ bản trong Java.', 7, FALSE),
  (15, 'java-lesson-8', 2, 'Hàm trong Java', '40:00', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Bài học giúp học sinh biết cách chia chương trình thành các hàm nhỏ để dễ quản lý.

Nội dung chính:
- Khái niệm method trong Java.
- Cấu trúc khai báo hàm.
- Hàm có return và hàm void.
- Tham số và đối số.
- Truyền tham trị trong Java.
- Gọi hàm và tái sử dụng mã lệnh.

Mục tiêu:
- Tự viết được method đơn giản.
- Biết thiết kế tham số và kiểu trả về.
- Áp dụng hàm để chia nhỏ bài toán.', 8, TRUE),
  (16, 'cpp-lesson-1', 3, 'Làm quen với ngôn ngữ lập trình C++', '25:00', '/assets/cpp-intro.mp4.mp4', 'Bài học giới thiệu ngôn ngữ lập trình C++ và cấu trúc cơ bản của một chương trình.

Nội dung chính:
- Khái niệm ngôn ngữ lập trình.
- C++ là gì và vai trò của C++.
- Cấu trúc cơ bản của chương trình C++.
- Thư viện, hàm main(), cout.
- Viết chương trình "Hello World".

Mục tiêu:
- Hiểu C++ là gì.
- Nhận diện cấu trúc chương trình cơ bản.
- Viết được chương trình C++ đầu tiên.', 1, FALSE),
  (17, 'cpp-lesson-2', 3, 'Các toán tử cơ bản trong C++', '28:00', '/assets/cpp-lesson-2.mp4.mp4', 'Bài học giúp học sinh sử dụng các toán tử phổ biến trong C++.

Nội dung chính:
- Toán tử số học.
- Toán tử so sánh.
- Toán tử logic.
- Toán tử gán.
- Viết chương trình thực hiện các phép tính cơ bản.

Mục tiêu:
- Hiểu khái niệm toán tử.
- Biết dùng toán tử trong biểu thức.
- Vận dụng vào các bài toán tính toán đơn giản.', 2, FALSE),
  (18, 'cpp-lesson-3', 3, 'Cấu trúc rẽ nhánh trong C++', '30:00', '/assets/cpp-lesson-3.mp4.mp4', 'Bài học giới thiệu các cấu trúc điều kiện trong C++.

Nội dung chính:
- Câu lệnh if.
- Câu lệnh if...else.
- Câu lệnh if...else if.
- Câu lệnh switch...case.
- Phân biệt khi nào dùng if...else và switch...case.

Mục tiêu:
- Biết lập trình điều kiện trong C++.
- Vận dụng vào các bài toán kiểm tra chẵn lẻ, đậu rớt, ngày trong tuần.', 3, TRUE),
  (19, 'cpp-lesson-4', 3, 'Giải bài tập rẽ nhánh trong C++', '26:00', '/assets/cpp-lesson-4.mp4.mp4', 'Bài học luyện tập các bài toán ứng dụng cấu trúc rẽ nhánh.

Nội dung chính:
- Kiểm tra số chẵn lẻ.
- Kiểm tra điểm đậu hay rớt.
- In tháng hoặc ngày trong tuần bằng switch...case.
- Phân tích điều kiện và chọn cấu trúc phù hợp.

Mục tiêu:
- Củng cố kiến thức về rẽ nhánh.
- Thành thạo viết chương trình điều kiện.
- Tăng khả năng phân tích bài toán.', 4, FALSE),
  (20, 'cpp-lesson-5', 3, 'Vòng lặp trong C++', '32:00', '/assets/cpp-lesson-5.mp4.mp4', 'Bài học giúp học sinh sử dụng vòng lặp để tối ưu chương trình.

Nội dung chính:
- Vòng lặp for.
- Vòng lặp while.
- Vòng lặp do...while.
- Sự khác nhau giữa các loại vòng lặp.
- Bài toán in dãy số và tính tổng.

Mục tiêu:
- Biết chọn vòng lặp phù hợp.
- Sử dụng vòng lặp để tránh lặp mã.
- Giải các bài toán có tính lặp.', 5, FALSE),
  (21, 'cpp-lesson-6', 3, 'Hàm trong C++', '30:00', '', 'Bài học giới thiệu hàm và cách chia chương trình thành các phần nhỏ.

Nội dung chính:
- Khái niệm hàm.
- Vai trò của hàm trong chương trình.
- Cấu trúc khai báo hàm.
- Hàm có giá trị trả về và hàm không trả về.
- Ví dụ: hàm tính tổng, bình phương.

Mục tiêu:
- Biết khai báo và gọi hàm.
- Tái sử dụng mã bằng hàm.
- Viết chương trình rõ ràng và dễ bảo trì.', 6, TRUE),
  (22, 'cpp-lesson-7', 3, 'Phân tích độ phức tạp thuật toán', '27:00', '', 'Bài học giới thiệu khái niệm độ phức tạp thuật toán trong lập trình.

Nội dung chính:
- Độ phức tạp là gì.
- Ký hiệu Big-O.
- Các mức độ phổ biến: O(1), O(n), O(n²).
- Liên hệ giữa vòng lặp và số bước thực hiện.
- So sánh hiệu quả giữa các thuật toán đơn giản.

Mục tiêu:
- Hiểu ý nghĩa của việc phân tích thuật toán.
- Nhận diện độ phức tạp cơ bản.
- Rèn tư duy tối ưu chương trình.', 7, FALSE),
  (23, 'html-lesson-1', 4, 'Giới thiệu HTML và cấu trúc trang web', '20:00', '/assets/html-intro.mp4', 'HTML là ngôn ngữ đánh dấu dùng để xây dựng cấu trúc nội dung cho trang web.

Nội dung chính:
- HTML là gì.
- Vai trò của HTML trong website.
- Cấu trúc cơ bản của một file HTML.
- Các thẻ html, head, body.
- Tạo trang HTML đầu tiên.

Mục tiêu:
- Hiểu HTML dùng để làm gì.
- Biết cấu trúc cơ bản của một trang web.
- Tạo được file HTML đơn giản.', 1, FALSE),
  (24, 'html-lesson-2', 4, 'Các thẻ văn bản cơ bản trong HTML', '24:00', '/assets/html-lesson-2.mp4', 'Bài học giới thiệu các thẻ văn bản thường dùng trong HTML.

Nội dung chính:
- Thẻ tiêu đề h1 đến h6.
- Thẻ đoạn văn p.
- Thẻ xuống dòng br.
- Thẻ in đậm strong, in nghiêng em.
- Cách trình bày nội dung văn bản trên web.

Mục tiêu:
- Sử dụng đúng các thẻ văn bản cơ bản.
- Biết phân biệt tiêu đề và đoạn văn.
- Trình bày nội dung rõ ràng trên web.', 2, TRUE),
  (25, 'html-lesson-3', 4, 'Danh sách và liên kết trong HTML', '22:00', '/assets/html-lesson-3.mp4', 'Bài học hướng dẫn tạo danh sách và liên kết trong HTML.

Nội dung chính:
- Danh sách có thứ tự ol.
- Danh sách không thứ tự ul.
- Phần tử danh sách li.
- Thẻ liên kết a.
- Thuộc tính href.
- Thuộc tính target.

Mục tiêu:
- Biết tạo menu hoặc danh sách nội dung.
- Gắn liên kết đến trang khác.
- Hiểu cách hoạt động của href.', 3, TRUE),
  (26, 'html-lesson-4', 4, 'Hình ảnh và bảng trong HTML', '26:00', '/assets/html-lesson-4.mp4', 'Bài học giúp học sinh hiển thị hình ảnh và dữ liệu dạng bảng.

Nội dung chính:
- Thẻ img và thuộc tính src, alt.
- Tạo bảng với table, tr, th, td.
- Thuộc tính colspan và rowspan cơ bản.
- Vai trò của alt trong SEO và accessibility.

Mục tiêu:
- Chèn được hình ảnh vào web.
- Tạo bảng dữ liệu cơ bản.
- Hiểu ý nghĩa của thuộc tính alt.', 4, FALSE),
  (27, 'html-lesson-5', 4, 'Form và input trong HTML', '30:00', '/assets/html-lesson-5.mp4', 'Bài học giới thiệu biểu mẫu nhập liệu trong HTML.

Nội dung chính:
- Thẻ form.
- Các input phổ biến: text, password, email, number.
- Thẻ label và button.
- Thuộc tính placeholder, required.
- Tạo form đăng nhập đơn giản.

Mục tiêu:
- Biết tạo form cơ bản.
- Hiểu cách thu thập dữ liệu từ người dùng.
- Tạo được form đăng nhập hoặc liên hệ.', 5, TRUE),
  (28, 'html-lesson-6', 4, 'Giới thiệu CSS và định dạng giao diện', '28:00', '/assets/html-lesson-6.mp4', 'Bài học hướng dẫn áp dụng CSS để làm đẹp trang web.

Nội dung chính:
- CSS là gì.
- Cách chèn CSS inline, internal, external.
- Thuộc tính màu sắc, font-size, margin, padding.
- Styling cho tiêu đề, nút bấm và đoạn văn.

Mục tiêu:
- Hiểu vai trò của CSS.
- Biết cách áp dụng CSS vào HTML.
- Làm cho giao diện rõ ràng và đẹp hơn.', 6, FALSE),
  (29, 'html-lesson-7', 4, 'Responsive layout cơ bản', '32:00', '/assets/html-lesson-7.mp4', 'Bài học giúp học sinh làm quen với giao diện responsive.

Nội dung chính:
- Khái niệm responsive web design.
- Sử dụng meta viewport.
- Flexbox cơ bản.
- Điều chỉnh bố cục theo màn hình.
- Giới thiệu media query.

Mục tiêu:
- Hiểu responsive là gì.
- Tạo bố cục web thích ứng đơn giản.
- Chuẩn bị nền tảng học frontend nâng cao.', 7, FALSE),
  (30, 'javascript-lesson-1', 5, 'Giới thiệu ngôn ngữ JavaScript', '22:00', '/assets/javascript-intro.mp4', 'Bài học giới thiệu JavaScript và vai trò của nó trong lập trình web.

Nội dung chính:
- JavaScript là gì.
- Vai trò của JavaScript trong frontend.
- Cách nhúng JavaScript vào HTML.
- Console và công cụ developer tools.
- Viết chương trình JavaScript đầu tiên.

Mục tiêu:
- Hiểu JavaScript dùng để làm gì.
- Biết cách chạy mã JavaScript.
- Làm quen với môi trường lập trình web.', 1, FALSE),
  (31, 'javascript-lesson-2', 5, 'Biến và kiểu dữ liệu trong JavaScript', '26:00', '/assets/javascript-lesson-2.mp4', 'Bài học giúp học sinh hiểu biến và các kiểu dữ liệu cơ bản trong JavaScript.

Nội dung chính:
- Khai báo biến với var, let, const.
- Kiểu dữ liệu number, string, boolean.
- undefined và null.
- Quy tắc đặt tên biến.
- Sự khác nhau giữa let và const.

Mục tiêu:
- Khai báo biến đúng cú pháp.
- Phân biệt các kiểu dữ liệu cơ bản.
- Dùng biến để lưu và xử lý dữ liệu.', 2, TRUE),
  (32, 'javascript-lesson-3', 5, 'Toán tử trong JavaScript', '24:00', '/assets/javascript-lesson-3.mp4', 'Bài học giới thiệu các toán tử phổ biến trong JavaScript.

Nội dung chính:
- Toán tử số học.
- Toán tử so sánh.
- Toán tử logic.
- Toán tử gán.
- Toán tử ba ngôi.

Mục tiêu:
- Viết biểu thức đúng cú pháp.
- Biết kết hợp toán tử trong điều kiện.
- Vận dụng vào bài toán đơn giản.', 3, FALSE),
  (33, 'javascript-lesson-4', 5, 'Câu lệnh điều kiện trong JavaScript', '28:00', '/assets/javascript-lesson-4.mp4', 'Bài học giúp học sinh điều khiển luồng chương trình bằng điều kiện.

Nội dung chính:
- if.
- if...else.
- if...else if.
- switch...case.
- So sánh === và ==.

Mục tiêu:
- Viết điều kiện logic chính xác.
- Biết chọn cấu trúc phù hợp.
- Tránh lỗi khi so sánh dữ liệu.', 4, TRUE),
  (34, 'javascript-lesson-5', 5, 'Vòng lặp trong JavaScript', '30:00', '/assets/javascript-lesson-5.mp4', 'Bài học hướng dẫn sử dụng vòng lặp để xử lý công việc lặp lại.

Nội dung chính:
- Vòng lặp for.
- while.
- do...while.
- break và continue.
- In dãy số và tính tổng.

Mục tiêu:
- Biết chọn đúng loại vòng lặp.
- Giảm lặp mã nguồn.
- Giải được bài toán lặp cơ bản.', 5, FALSE),
  (35, 'javascript-lesson-6', 5, 'Hàm trong JavaScript', '32:00', '/assets/javascript-lesson-6.mp4', 'Bài học giúp học sinh hiểu hàm và cách tái sử dụng mã nguồn.

Nội dung chính:
- Khái niệm function.
- Hàm có tham số.
- Giá trị trả về return.
- Function declaration và arrow function.
- Gọi hàm và tái sử dụng logic.

Mục tiêu:
- Tự viết được hàm đơn giản.
- Biết truyền tham số và nhận kết quả.
- Chia nhỏ chương trình thành các phần rõ ràng.', 6, TRUE),
  (36, 'javascript-lesson-7', 5, 'Chuỗi và mảng trong JavaScript', '29:00', '/assets/javascript-lesson-7.mp4', 'Bài học giới thiệu hai kiểu dữ liệu rất quan trọng trong JavaScript.

Nội dung chính:
- String và các thao tác cơ bản.
- Array và cách truy cập phần tử.
- length, push, pop.
- Duyệt mảng với for.
- Kết hợp chuỗi và mảng trong bài toán thực tế.

Mục tiêu:
- Làm việc được với chuỗi và mảng.
- Biết lưu danh sách dữ liệu.
- Xử lý dữ liệu đơn giản trong JS.', 7, FALSE),
  (37, 'javascript-lesson-8', 5, 'DOM cơ bản và sự kiện', '35:00', '/assets/javascript-lesson-8.mp4', 'Bài học giúp học sinh tương tác với giao diện HTML bằng JavaScript.

Nội dung chính:
- DOM là gì.
- document.getElementById.
- Thay đổi nội dung bằng textContent.
- Bắt sự kiện click.
- Tạo nút bấm thay đổi nội dung trang.

Mục tiêu:
- Hiểu cách JavaScript thao tác với HTML.
- Biết xử lý sự kiện người dùng.
- Tạo tương tác đơn giản trên web.', 8, TRUE);
-- Practice metadata
INSERT INTO lesson_practices (id, lesson_id, language, starter_code, expected_keyword)
VALUES
  (1, 4, 'python', '# Hãy thêm comment mô tả chương trình bên dưới

print("Hello Python")', '#'),
  (2, 5, 'python', 'a = 5
b = 7

# Hãy tạo biến total lưu tổng của a và b
', 'total=a+b'),
  (3, 6, 'python', 'x = 10
y = 3

# Hãy in ra phép chia lấy phần nguyên của x cho y
', 'print(x//y)'),
  (4, 7, 'python', 'first_name = "Huy"
last_name = "Le"

# Hãy tạo biến full_name bằng cách ghép first_name và last_name
', 'full_name=first_name+" "+last_name'),
  (5, 10, 'java', 'public class Main {
  public static void main(String[] args) {
    int a = 5;
    int b = 10;

    // Tạo biến sum để lưu tổng của a và b
  }
}', 'intsum=a+b;'),
  (6, 15, 'java', 'public class Main {
  static int sum(int a, int b) {
    // return tong cua a va b
  }
}', 'returna+b;'),
  (7, 18, 'cpp', '#include <iostream>
using namespace std;

int main() {
  int n = 4;

  // Viet cau lenh if de kiem tra n la so chan
  return 0;
}', 'if(n%2==0)'),
  (8, 21, 'cpp', '#include <iostream>
using namespace std;

int sum(int a, int b) {
  // return tong cua a va b
}

int main() {
  cout << sum(3, 4);
  return 0;
}', 'returna+b;'),
  (9, 24, 'html', '<!DOCTYPE html>
<html>
  <body>
    <!-- Hãy thêm một tiêu đề h1 và một đoạn văn p vào đây -->
  </body>
</html>', '<h1>'),
  (10, 25, 'html', '<!DOCTYPE html>
<html>
  <body>
    <!-- Hãy tạo một liên kết đến https://example.com -->
  </body>
</html>', '<a href="https://example.com">'),
  (11, 27, 'html', '<!DOCTYPE html>
<html>
  <body>
    <form>
      <!-- Hãy thêm input email và nút Submit -->
    </form>
  </body>
</html>', 'type="email"'),
  (12, 31, 'java', 'let a = 5;
let b = 7;

// Hãy tạo biến total lưu tổng của a và b
', 'total=a+b'),
  (13, 33, 'java', 'let n = 4;

// Hãy viết câu lệnh if để kiểm tra n là số chẵn
', 'if(n%2===0)'),
  (14, 35, 'java', 'function sum(a, b) {
  // return tong cua a va b
}
', 'returna+b'),
  (15, 37, 'java', '<button id="btn">Click me</button>
<p id="text">Hello</p>

<script>
  // Hãy viết code để khi click button thì đổi nội dung p thành "Xin chao"
</script>', 'document.getElementById("btn")');
-- Practice test cases
INSERT INTO practice_test_cases (id, practice_id, case_order, input_text, expected_text)
VALUES
  (1, 1, 1, 'Thêm một dòng comment trước lệnh print', 'Có chứa ký tự #'),
  (2, 2, 1, 'a = 5, b = 7', '12'),
  (3, 2, 2, 'Tạo biến total', 'total = a + b'),
  (4, 3, 1, 'x = 10, y = 3', '3'),
  (5, 4, 1, 'first_name = "Huy", last_name = "Le"', 'Huy Le'),
  (6, 5, 1, 'a = 5, b = 10', '15'),
  (7, 6, 1, 'sum(2, 3)', '5'),
  (8, 6, 2, 'sum(10, 5)', '15'),
  (9, 7, 1, 'n = 4', 'So chan'),
  (10, 8, 1, 'sum(3, 4)', '7'),
  (11, 8, 2, 'sum(10, 2)', '12'),
  (12, 9, 1, 'Tạo 1 tiêu đề và 1 đoạn văn', 'Có chứa thẻ h1 và p'),
  (13, 10, 1, 'Tạo link example.com', 'Có thẻ a và thuộc tính href hợp lệ'),
  (14, 11, 1, 'Thêm ô email và nút gửi', 'Có input email và button'),
  (15, 12, 1, 'a = 5, b = 7', '12'),
  (16, 12, 2, 'Tạo biến total', 'total = a + b'),
  (17, 13, 1, 'n = 4', 'So chan'),
  (18, 14, 1, 'sum(2, 3)', '5'),
  (19, 14, 2, 'sum(10, 5)', '15'),
  (20, 15, 1, 'Click button', 'Noi dung doi thanh Xin chao');
-- Demo learning activity
INSERT INTO login_logs (id, user_id, login_time)
VALUES
  (1, 1, NOW() - INTERVAL '1 day'),
  (2, 2, NOW() - INTERVAL '2 hours'),
  (3, 6, NOW() - INTERVAL '1 hour'),
  (4, 7, NOW() - INTERVAL '5 hours'),
  (5, 8, NOW() - INTERVAL '3 days 2 hours'),
  (6, 9, NOW() - INTERVAL '22 hours'),
  (7, 10, NOW() - INTERVAL '9 days 4 hours'),
  (8, 3, NOW() - INTERVAL '3 days'),
  (9, 3, NOW() - INTERVAL '1 day 3 hours'),
  (10, 4, NOW() - INTERVAL '6 days'),
  (11, 4, NOW() - INTERVAL '2 days 4 hours'),
  (12, 5, NOW() - INTERVAL '12 days'),
  (13, 5, NOW() - INTERVAL '9 days'),
  (14, 11, NOW() - INTERVAL '6 hours'),
  (15, 11, NOW() - INTERVAL '2 days 3 hours'),
  (16, 12, NOW() - INTERVAL '2 days'),
  (17, 12, NOW() - INTERVAL '6 days 2 hours'),
  (18, 13, NOW() - INTERVAL '10 hours'),
  (19, 13, NOW() - INTERVAL '3 days 5 hours'),
  (20, 14, NOW() - INTERVAL '14 hours'),
  (21, 14, NOW() - INTERVAL '4 days 1 hour'),
  (22, 15, NOW() - INTERVAL '18 hours'),
  (23, 15, NOW() - INTERVAL '5 days'),
  (24, 16, NOW() - INTERVAL '2 days 5 hours'),
  (25, 17, NOW() - INTERVAL '8 days 4 hours'),
  (26, 18, NOW() - INTERVAL '7 hours'),
  (27, 18, NOW() - INTERVAL '1 day 9 hours');
INSERT INTO lesson_sessions (id, user_id, lesson_id, start_time, end_time, duration_seconds)
VALUES
  (1, 3, 4, NOW() - INTERVAL '1 day 2 hours', NOW() - INTERVAL '1 day 1 hour 25 minutes', 2100),
  (2, 3, 31, NOW() - INTERVAL '10 hours', NOW() - INTERVAL '9 hours 20 minutes', 2400),
  (3, 4, 10, NOW() - INTERVAL '2 days 5 hours', NOW() - INTERVAL '2 days 4 hours 20 minutes', 2400),
  (4, 4, 27, NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours 35 minutes', 1500),
  (5, 5, 18, NOW() - INTERVAL '8 days 1 hour', NOW() - INTERVAL '8 days 35 minutes', 1500),
  (6, 11, 6, NOW() - INTERVAL '2 days 6 hours', NOW() - INTERVAL '2 days 5 hours 5 minutes', 3300),
  (7, 11, 33, NOW() - INTERVAL '1 day 4 hours', NOW() - INTERVAL '1 day 3 hours 30 minutes', 1800),
  (8, 12, 3, NOW() - INTERVAL '7 days 2 hours', NOW() - INTERVAL '7 days 1 hour 35 minutes', 1500),
  (9, 13, 26, NOW() - INTERVAL '18 hours', NOW() - INTERVAL '17 hours 25 minutes', 2100),
  (10, 13, 2, NOW() - INTERVAL '5 days 1 hour', NOW() - INTERVAL '5 days 30 minutes', 1800),
  (11, 14, 13, NOW() - INTERVAL '12 hours', NOW() - INTERVAL '11 hours 15 minutes', 2700),
  (12, 14, 19, NOW() - INTERVAL '3 days 6 hours', NOW() - INTERVAL '3 days 5 hours 20 minutes', 2400),
  (13, 15, 35, NOW() - INTERVAL '16 hours', NOW() - INTERVAL '15 hours 10 minutes', 3000),
  (14, 16, 20, NOW() - INTERVAL '9 days 1 hour', NOW() - INTERVAL '9 days', 3600),
  (15, 16, 12, NOW() - INTERVAL '2 days 7 hours', NOW() - INTERVAL '2 days 6 hours 25 minutes', 2100),
  (16, 17, 34, NOW() - INTERVAL '8 days 4 hours', NOW() - INTERVAL '8 days 3 hours 40 minutes', 1200),
  (17, 18, 7, NOW() - INTERVAL '6 hours', NOW() - INTERVAL '5 hours 5 minutes', 3300),
  (18, 18, 25, NOW() - INTERVAL '1 day 8 hours', NOW() - INTERVAL '1 day 7 hours 25 minutes', 2100);
INSERT INTO lesson_submissions (id, user_id, lesson_id, submitted_code, status, result_message, submitted_at)
VALUES
  (1, 3, 5, 'a = 5
b = 7
total = a + b
print(total)', 'passed', 'Bai lam hop le', NOW() - INTERVAL '22 hours'),
  (2, 3, 31, 'let age = 18;
console.log(age);', 'passed', 'Bai lam hop le', NOW() - INTERVAL '8 hours'),
  (3, 4, 10, 'int age = 20;
System.out.println(age);', 'passed', 'Bai lam hop le', NOW() - INTERVAL '2 days 3 hours'),
  (4, 4, 27, '<form>
  <label>Ho ten</label>
</form>', 'failed', 'Code chua dung yeu cau, kiem tra lai', NOW() - INTERVAL '3 hours'),
  (5, 5, 18, 'int score = 5;
if (score > 8) {
  cout << "Gioi";
}', 'failed', 'Code chua dung yeu cau, kiem tra lai', NOW() - INTERVAL '8 days 20 minutes'),
  (6, 11, 6, 'x = 10
y = 3
print(x // y)', 'passed', 'Dung yeu cau bai tap', NOW() - INTERVAL '1 day 5 hours'),
  (7, 11, 33, 'if (score >= 5) {
  console.log(''Pass'');
}', 'passed', 'Logic on va dung cu phap', NOW() - INTERVAL '20 hours'),
  (8, 12, 5, 'a = 5
b = 7
print(a + b)', 'failed', 'Can tao bien total theo dung yeu cau bai', NOW() - INTERVAL '3 days 2 hours'),
  (9, 13, 27, '<form>
  <input type=''text''>
</form>', 'failed', 'Chua co label va nut submit', NOW() - INTERVAL '19 hours'),
  (10, 14, 15, 'static int sum(int a, int b) {
  return a + b;
}', 'passed', 'Method dung yeu cau', NOW() - INTERVAL '11 hours'),
  (11, 15, 35, 'function sum(a, b) {
  return a + b;
}', 'passed', 'Da truyen tham so va return dung', NOW() - INTERVAL '15 hours'),
  (12, 16, 10, 'byte n = 130;
System.out.println(n);', 'failed', 'Dang gap loi typing, can xem lai phan ep kieu', NOW() - INTERVAL '2 days 4 hours'),
  (13, 16, 21, 'int sum(int a, int b) {
  return a + b;
}', 'passed', 'Ham dung yeu cau', NOW() - INTERVAL '8 days 21 hours'),
  (14, 17, 33, 'if (n % 2 == 0) {
  console.log(''chan'')
}', 'pending', 'Dang cho mentor review lai logic va style', NOW() - INTERVAL '7 days 22 hours'),
  (15, 18, 7, 'first = ''Pham''
last = ''Minh''
full_name = first + '' '' + last', 'passed', 'Bai lam dat muc tieu', NOW() - INTERVAL '5 hours'),
  (16, 18, 25, '<a href=''https://example.com'' target=''_blank''>Example</a>', 'passed', 'Dung the va thuoc tinh', NOW() - INTERVAL '1 day 6 hours');
INSERT INTO student_predictions (id, user_id, prediction_date, risk_score, risk_level, reasons_json, recommended_action, inactive_days, login_count, login_7d, session_count, session_7d, total_learning_time, learning_time_7d, submission_count, passed_count, failed_count, completion_rate, predicted_at)
VALUES
  (1, 3, CURRENT_DATE - 2, 24, 'Thap', '["Dang duy tri tan suat hoc tap on dinh"]', 'Tiep tuc theo doi dinh ky va duy tri dong luc hoc tap.', 1, 2, 2, 2, 2, 4500, 4500, 2, 2, 0, 100, NOW() - INTERVAL '2 days'),
  (2, 3, CURRENT_DATE - 1, 18, 'Thap', '["Hoc vien quay lai he thong deu dan"]', 'Tiep tuc theo doi dinh ky va duy tri dong luc hoc tap.', 0, 2, 2, 2, 2, 4500, 4500, 2, 2, 0, 100, NOW() - INTERVAL '1 day'),
  (3, 3, CURRENT_DATE, 16, 'Thap', '["Tien do va bai nop dang o muc tot"]', 'Tiep tuc theo doi dinh ky va duy tri dong luc hoc tap.', 0, 2, 2, 2, 2, 4500, 4500, 2, 2, 0, 100, NOW()),
  (4, 4, CURRENT_DATE - 2, 38, 'Trung binh', '["So bai dat chua cao","Tan suat hoc tap o muc trung binh"]', 'Gui nhac hoc, theo doi lai sau 48h va mentor note theo ly do: So bai dat chua cao.', 2, 2, 2, 2, 2, 3900, 3900, 2, 1, 1, 50, NOW() - INTERVAL '2 days'),
  (5, 4, CURRENT_DATE - 1, 42, 'Trung binh', '["Co bai thuc hanh chua dat","Can tang tan suat hoc"]', 'Gui nhac hoc, theo doi lai sau 48h va mentor note theo ly do: Co bai thuc hanh chua dat.', 1, 2, 2, 2, 2, 3900, 3900, 2, 1, 1, 50, NOW() - INTERVAL '1 day'),
  (6, 4, CURRENT_DATE, 44, 'Trung binh', '["Can bo sung bai tap form HTML","Theo doi de tranh giam tuong tac"]', 'Gui nhac hoc, theo doi lai sau 48h va mentor note theo ly do: Can bo sung bai tap form HTML.', 0, 2, 2, 2, 2, 3900, 3900, 2, 1, 1, 50, NOW()),
  (7, 5, CURRENT_DATE - 2, 68, 'Cao', '["Khong hoat dong nhieu ngay","Bai thuc hanh chua dat"]', 'Uu tien mentor goi 1:1 trong 24h va gui nhac hoc ngay. Ly do chinh: Khong hoat dong nhieu ngay.', 8, 2, 0, 1, 0, 1500, 0, 1, 0, 1, 0, NOW() - INTERVAL '2 days'),
  (8, 5, CURRENT_DATE - 1, 72, 'Cao', '["Khong co phien hoc trong 7 ngay","Khong dang nhap gan day"]', 'Uu tien mentor goi 1:1 trong 24h va gui nhac hoc ngay. Ly do chinh: Khong co phien hoc trong 7 ngay.', 9, 2, 0, 1, 0, 1500, 0, 1, 0, 1, 0, NOW() - INTERVAL '1 day'),
  (9, 5, CURRENT_DATE, 76, 'Cao', '["Hoc vien co nguy co bo hoc cao","Can mentor can thiep som"]', 'Uu tien mentor goi 1:1 trong 24h va gui nhac hoc ngay. Ly do chinh: Hoc vien co nguy co bo hoc cao.', 10, 2, 0, 1, 0, 1500, 0, 1, 0, 1, 0, NOW()),
  (10, 11, CURRENT_DATE - 2, 34, 'Trung binh', '["Dang hoc song song Python va JavaScript","Can giu nhip nop bai deu"]', 'Duy tri 2 buoi mentor ngan moi tuan de giu tien do cho ca hai mon.', 1, 4, 4, 2, 2, 5100, 5100, 2, 2, 0, 76, NOW() - INTERVAL '2 days'),
  (11, 11, CURRENT_DATE - 1, 27, 'Thap', '["Hoc vien co tien bo sau buoi mentor 1:1"]', 'Tiep tuc giao bai ung dung nhe de giu dong luc hoc tap.', 0, 5, 4, 2, 2, 5100, 5100, 2, 2, 0, 80, NOW() - INTERVAL '1 day'),
  (12, 11, CURRENT_DATE, 22, 'Thap', '["Tien do on dinh va tuong tac tot voi mentor"]', 'Co the tang do kho bai tap va bat dau mini project nho.', 0, 5, 4, 2, 2, 5100, 5100, 2, 2, 0, 82, NOW()),
  (13, 12, CURRENT_DATE - 2, 49, 'Trung binh', '["Tien do cham hon lo trinh","Can luyen them bai bien va toan tu"]', 'Sap xep them mot buoi mentor code review cho cac bai Python co ban.', 3, 3, 2, 1, 1, 2100, 2100, 1, 0, 1, 35, NOW() - INTERVAL '2 days'),
  (14, 12, CURRENT_DATE - 1, 43, 'Trung binh', '["Hoc vien da quay lai he thong nhung chua nop lai bai"]', 'Nhac hoc vien nop lai bai bien trong 24h toi.', 2, 3, 2, 1, 1, 2100, 2100, 1, 0, 1, 38, NOW() - INTERVAL '1 day'),
  (15, 12, CURRENT_DATE, 37, 'Trung binh', '["Da co tuong tac lai nhung can bo sung thuc hanh"]', 'Giao lai bai tap va follow-up sau 48h de chot nhip hoc.', 1, 4, 2, 1, 1, 2100, 2100, 1, 0, 1, 42, NOW()),
  (16, 13, CURRENT_DATE - 2, 46, 'Trung binh', '["Dang hoc hai mon song song","Form HTML va Python co ban chua deu"]', 'Chia nho workload theo tung mon va uu tien bai form truoc.', 2, 3, 2, 2, 2, 4200, 4200, 1, 0, 1, 51, NOW() - INTERVAL '2 days'),
  (17, 13, CURRENT_DATE - 1, 39, 'Trung binh', '["Hoc vien da vao hoc deu hon sau buoi feedback"]', 'Duy tri Q&A ngan va check bai moi trong ngay mai.', 1, 4, 3, 2, 2, 4200, 4200, 1, 0, 1, 56, NOW() - INTERVAL '1 day'),
  (18, 13, CURRENT_DATE, 33, 'Trung binh', '["Tien do da on hon nhung van can theo doi form HTML"]', 'Tiep tuc mentor 1:1 nhe va giao them mot bai semantic HTML.', 0, 4, 3, 2, 2, 4200, 4200, 1, 0, 1, 58, NOW()),
  (19, 14, CURRENT_DATE - 2, 36, 'Trung binh', '["Can tap trung method va re nhanh","Hoc vien dang hoc ca Java va C++"]', 'Mentor can gop bai tap tong hop de hoc vien khong bi phan manh kien thuc.', 1, 4, 3, 2, 2, 5100, 5100, 1, 1, 0, 68, NOW() - INTERVAL '2 days'),
  (20, 14, CURRENT_DATE - 1, 31, 'Trung binh', '["Hoc vien giu nhip hoc tot sau buoi Java 1:1"]', 'Tiep tuc giao bai code nho va check lai do hieu bai trong 2 ngay toi.', 0, 4, 3, 2, 2, 5100, 5100, 1, 1, 0, 72, NOW() - INTERVAL '1 day'),
  (21, 14, CURRENT_DATE, 26, 'Thap', '["Tien do on va bai nop dat yeu cau"]', 'Co the day sang bai tap tong hop Java/C++ kho hon.', 0, 4, 3, 2, 2, 5100, 5100, 1, 1, 0, 74, NOW()),
  (22, 15, CURRENT_DATE - 2, 44, 'Trung binh', '["Can chia deu thoi gian cho HTML, JavaScript va Python"]', 'Sap xep lich hoc ro rang theo tung mon trong 1 tuan toi.', 2, 4, 3, 1, 1, 4800, 3000, 1, 1, 0, 60, NOW() - INTERVAL '2 days'),
  (23, 15, CURRENT_DATE - 1, 40, 'Trung binh', '["Hoc vien co tuong tac tot hon sau buoi mentor JS"]', 'Duy tri check-in nhanh va giao them bai DOM nho.', 1, 4, 3, 1, 1, 4800, 3000, 1, 1, 0, 63, NOW() - INTERVAL '1 day'),
  (24, 15, CURRENT_DATE, 36, 'Trung binh', '["Tien do da deu hon nhung van can theo doi tai nha"]', 'Theo doi them 1 tuan nua truoc khi giam tan suat mentor.', 0, 5, 3, 1, 1, 4800, 3000, 1, 1, 0, 65, NOW()),
  (25, 16, CURRENT_DATE - 2, 66, 'Cao', '["Khoang cach hoc tap dang dai","Can mentor theo sat bai C++ va Java"]', 'Can mentor nhac hoc va dat lich review co dinh trong 3 ngay toi.', 6, 2, 1, 2, 1, 5700, 2100, 2, 1, 1, 42, NOW() - INTERVAL '2 days'),
  (26, 16, CURRENT_DATE - 1, 58, 'Trung binh', '["Hoc vien da quay lai nop bai C++","Van con loi typing o Java"]', 'Uu tien mot buoi sua bai typing va mot buoi ham C++.', 4, 3, 2, 2, 1, 5700, 2100, 2, 1, 1, 46, NOW() - INTERVAL '1 day'),
  (27, 16, CURRENT_DATE, 52, 'Trung binh', '["Co tien trien nhung can giam khoang cach hoc tap"]', 'Tiep tuc mentor sat trong 1 tuan va check attendance hang ngay.', 2, 3, 2, 2, 1, 5700, 2100, 2, 1, 1, 48, NOW()),
  (28, 17, CURRENT_DATE - 2, 70, 'Cao', '["Assignment dang pause","Khong co bai nop moi trong nhieu ngay"]', 'Lien he truc tiep va xac nhan kha nang tiep tuc lo trinh trong 24h.', 8, 1, 0, 1, 0, 1200, 0, 1, 0, 1, 18, NOW() - INTERVAL '2 days'),
  (29, 17, CURRENT_DATE - 1, 72, 'Cao', '["Hoc vien bo lo 2 lich mentor lien tiep","Nguy co dung hoc cao"]', 'Can mentor goi 1:1 va thong bao admin neu khong co phan hoi.', 9, 1, 0, 1, 0, 1200, 0, 1, 0, 1, 18, NOW() - INTERVAL '1 day'),
  (30, 17, CURRENT_DATE, 67, 'Cao', '["Da co follow-up nhung tuong tac van rat thap"]', 'Theo doi them 48h, neu khong cai thien thi chuyen trang thai canh bao cao.', 7, 1, 0, 1, 0, 1200, 0, 1, 0, 1, 20, NOW()),
  (31, 18, CURRENT_DATE - 2, 29, 'Thap', '["Tien do deu o Python va HTML"]', 'Co the mo rong sang bai tap van dung nho de giu hieu suat.', 1, 4, 3, 2, 2, 5400, 5400, 2, 2, 0, 76, NOW() - INTERVAL '2 days'),
  (32, 18, CURRENT_DATE - 1, 24, 'Thap', '["Hoc vien duy tri lich hoc deu va hoi bai chu dong"]', 'Tiep tuc giao bai tong hop HTML + Python nho.', 0, 4, 3, 2, 2, 5400, 5400, 2, 2, 0, 80, NOW() - INTERVAL '1 day'),
  (33, 18, CURRENT_DATE, 20, 'Thap', '["Tien do rat tot va co kha nang tu hoc"]', 'Co the giao them mini project ket hop HTML va Python.', 0, 4, 3, 2, 2, 5400, 5400, 2, 2, 0, 84, NOW());
-- Reset sequences sau khi insert tay id
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1), true);
SELECT setval(pg_get_serial_sequence('courses', 'id'), COALESCE((SELECT MAX(id) FROM courses), 1), true);
SELECT setval(pg_get_serial_sequence('lessons', 'id'), COALESCE((SELECT MAX(id) FROM lessons), 1), true);
SELECT setval(pg_get_serial_sequence('lesson_practices', 'id'), COALESCE((SELECT MAX(id) FROM lesson_practices), 1), true);
SELECT setval(pg_get_serial_sequence('practice_test_cases', 'id'), COALESCE((SELECT MAX(id) FROM practice_test_cases), 1), true);
SELECT setval(pg_get_serial_sequence('login_logs', 'id'), COALESCE((SELECT MAX(id) FROM login_logs), 1), true);
SELECT setval(pg_get_serial_sequence('mentor_student_assignments', 'id'), COALESCE((SELECT MAX(id) FROM mentor_student_assignments), 1), true);
SELECT setval(pg_get_serial_sequence('mentor_activity_logs', 'id'), COALESCE((SELECT MAX(id) FROM mentor_activity_logs), 1), true);
SELECT setval(pg_get_serial_sequence('lesson_sessions', 'id'), COALESCE((SELECT MAX(id) FROM lesson_sessions), 1), true);
SELECT setval(pg_get_serial_sequence('lesson_submissions', 'id'), COALESCE((SELECT MAX(id) FROM lesson_submissions), 1), true);
SELECT setval(pg_get_serial_sequence('student_predictions', 'id'), COALESCE((SELECT MAX(id) FROM student_predictions), 1), true);
SELECT setval(pg_get_serial_sequence('assignments', 'id'), COALESCE((SELECT MAX(id) FROM assignments), 1), true);
SELECT setval(pg_get_serial_sequence('assignment_submissions', 'id'), COALESCE((SELECT MAX(id) FROM assignment_submissions), 1), true);
SELECT setval(pg_get_serial_sequence('forum_threads', 'id'), COALESCE((SELECT MAX(id) FROM forum_threads), 1), true);
SELECT setval(pg_get_serial_sequence('forum_replies', 'id'), COALESCE((SELECT MAX(id) FROM forum_replies), 1), true);
SELECT setval(pg_get_serial_sequence('forum_reply_likes', 'id'), COALESCE((SELECT MAX(id) FROM forum_reply_likes), 1), true);
SELECT setval(pg_get_serial_sequence('quizzes', 'id'), COALESCE((SELECT MAX(id) FROM quizzes), 1), true);
SELECT setval(pg_get_serial_sequence('quiz_questions', 'id'), COALESCE((SELECT MAX(id) FROM quiz_questions), 1), true);
SELECT setval(pg_get_serial_sequence('quiz_question_options', 'id'), COALESCE((SELECT MAX(id) FROM quiz_question_options), 1), true);
COMMIT;
