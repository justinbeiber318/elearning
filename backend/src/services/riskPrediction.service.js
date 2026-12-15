const db = require("../config/db");

function normalizeDate(value) {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getMostRecentActivityDate(student) {
  const candidates = [
    normalizeDate(student.last_login_at),
    normalizeDate(student.last_session_at),
    normalizeDate(student.last_submission_at),
  ].filter(Boolean);

  if (!candidates.length) return null;

  return candidates.reduce((latest, current) => {
    return current > latest ? current : latest;
  });
}

function getInactiveDays(student) {
  const latestActivity = getMostRecentActivityDate(student);

  if (!latestActivity) return 999;

  return Math.max(
    0,
    Math.floor((Date.now() - latestActivity.getTime()) / (1000 * 60 * 60 * 24))
  );
}

function pushReason(reasons, condition, message) {
  if (condition) reasons.push(message);
}

function getRecommendedAction(riskLevel, reasons) {
  const primaryReason = reasons[0] || "Tương tác học tập đang giảm";

  if (riskLevel === "Cao") {
    return `Ưu tiên mentor gọi 1:1 trong 24h và gửi nhắc học ngay. Lý do chính: ${primaryReason}.`;
  }

  if (riskLevel === "Trung binh") {
    return `Gửi nhắc học, theo dõi lại sau 48h và mentor note theo lý do: ${primaryReason}.`;
  }

  return "Tiếp tục theo dõi định kỳ và duy trì động lực học tập.";
}

function buildRiskProfile(student) {
  const inactiveDays = getInactiveDays(student);
  const loginCount = Number(student.login_count || 0);
  const login7d = Number(student.login_7d || 0);
  const sessionCount = Number(student.session_count || 0);
  const session7d = Number(student.session_7d || 0);
  const totalLearningTime = Number(student.total_learning_time || 0);
  const learningTime7d = Number(student.learning_time_7d || 0);
  const submissionCount = Number(student.submission_count || 0);
  const passedCount = Number(student.passed_count || 0);
  const failedCount = Number(student.failed_count || 0);

  const learningMinutes7d = Math.round(learningTime7d / 60);
  const totalLearningMinutes = Math.round(totalLearningTime / 60);

  const completionRate = submissionCount
    ? Math.round((passedCount / submissionCount) * 100)
    : 0;

  let riskScore = 0;
  const reasons = [];

  if (inactiveDays >= 14) {
    riskScore += 35;
    reasons.push(`Không có hoạt động học tập ${inactiveDays} ngày`);
  } else if (inactiveDays >= 7) {
    riskScore += 25;
    reasons.push(`Không hoạt động ${inactiveDays} ngày gần đây`);
  } else if (inactiveDays >= 3) {
    riskScore += 10;
    reasons.push(
      `Tần suất quay lại hệ thống đang giảm (${inactiveDays} ngày)`
    );
  }

  if (login7d === 0) {
    riskScore += 15;
    reasons.push("7 ngày qua chưa đăng nhập lần nào");
  } else if (login7d < 2) {
    riskScore += 10;
    reasons.push(`7 ngày qua chỉ đăng nhập ${login7d} lần`);
  }

  if (session7d === 0) {
    riskScore += 15;
    reasons.push("7 ngày qua chưa có phiên học nào");
  } else if (session7d < 2) {
    riskScore += 10;
    reasons.push(`7 ngày qua chỉ có ${session7d} phiên học`);
  }

  if (learningTime7d < 1800) {
    riskScore += 15;
    reasons.push(
      `Tổng thời lượng học 7 ngày chỉ khoảng ${learningMinutes7d} phút`
    );
  } else if (learningTime7d < 3600) {
    riskScore += 8;
    reasons.push(
      `Thời lượng học 7 ngày còn thấp (${learningMinutes7d} phút)`
    );
  }

  if (submissionCount === 0) {
    riskScore += 8;
    reasons.push("Chưa có bài nộp thực hành để đánh giá tiến độ");
  } else {
    pushReason(
      reasons,
      failedCount > passedCount,
      `Tỷ lệ bài chưa đạt cao (${failedCount}/${submissionCount} bài)`
    );

    if (failedCount > passedCount) {
      riskScore += 12;
    } else if (completionRate < 50) {
      riskScore += 6;
      reasons.push(
        `Tỷ lệ hoàn thành bài thực hành mới đạt ${completionRate}%`
      );
    }
  }

  riskScore = Math.min(100, riskScore);

  let riskLevel = "Thap";

  if (riskScore >= 60) {
    riskLevel = "Cao";
  } else if (riskScore >= 30) {
    riskLevel = "Trung binh";
  }

  const attendanceLabel =
    riskLevel === "Cao"
      ? "Thấp"
      : riskLevel === "Trung binh"
      ? "Trung bình"
      : "Ổn định";

  return {
    id: student.id,
    user_id: student.id,
    full_name: student.full_name,
    email: student.email,

    login_count: loginCount,
    login_7d: login7d,

    session_count: sessionCount,
    session_7d: session7d,

    total_learning_time: totalLearningTime,
    total_learning_minutes: totalLearningMinutes,

    learning_time_7d: learningTime7d,
    learning_minutes_7d: learningMinutes7d,

    submission_count: submissionCount,
    passed_count: passedCount,
    failed_count: failedCount,

    completion_rate: completionRate,

    inactive_days: inactiveDays,

    last_login_at: student.last_login_at,
    last_session_at: student.last_session_at,
    last_submission_at: student.last_submission_at,

    last_activity_at: getMostRecentActivityDate(student),

    risk_score: riskScore,
    risk_level: riskLevel,
    risk: riskLevel,

    attendance_label: attendanceLabel,

    reasons,

    recommended_action: getRecommendedAction(riskLevel, reasons),
  };
}

async function ensurePredictionTable() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS student_predictions (
      id SERIAL PRIMARY KEY,
      user_id INT NOT NULL,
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
      completion_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
      predicted_at TIMESTAMP DEFAULT NOW(),

      CONSTRAINT uniq_user_prediction_day
      UNIQUE(user_id, prediction_date)
    );
  `);
}

async function fetchStudentMetrics(userId = null) {
  const params = [];
  let studentFilterSql = "";

  if (userId) {
    studentFilterSql = " AND u.id = $1";
    params.push(userId);
  }

  const result = await db.query(
    `
      SELECT
        u.id,
        u.full_name,
        u.email,

        COALESCE(login_all.login_count, 0) AS login_count,
        COALESCE(login_7d.login_7d, 0) AS login_7d,
        login_all.last_login_at,

        COALESCE(session_all.session_count, 0) AS session_count,
        COALESCE(session_7d.session_7d, 0) AS session_7d,

        COALESCE(session_all.total_learning_time, 0) AS total_learning_time,
        COALESCE(session_7d.learning_time_7d, 0) AS learning_time_7d,

        session_all.last_session_at,

        COALESCE(submission_all.submission_count, 0) AS submission_count,
        COALESCE(submission_all.passed_count, 0) AS passed_count,
        COALESCE(submission_all.failed_count, 0) AS failed_count,

        submission_all.last_submission_at

      FROM users u

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS login_count,
          MAX(login_time) AS last_login_at
        FROM login_logs
        GROUP BY user_id
      ) AS login_all
      ON login_all.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS login_7d
        FROM login_logs
        WHERE login_time >= NOW() - INTERVAL '7 days'
        GROUP BY user_id
      ) AS login_7d
      ON login_7d.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS session_count,
          COALESCE(SUM(duration_seconds), 0) AS total_learning_time,
          MAX(COALESCE(end_time, start_time)) AS last_session_at
        FROM lesson_sessions
        GROUP BY user_id
      ) AS session_all
      ON session_all.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS session_7d,
          COALESCE(SUM(duration_seconds), 0) AS learning_time_7d
        FROM lesson_sessions
        WHERE start_time >= NOW() - INTERVAL '7 days'
        GROUP BY user_id
      ) AS session_7d
      ON session_7d.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS submission_count,
          SUM(CASE WHEN status = 'passed' THEN 1 ELSE 0 END) AS passed_count,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
          MAX(submitted_at) AS last_submission_at
        FROM lesson_submissions
        GROUP BY user_id
      ) AS submission_all
      ON submission_all.user_id = u.id

      WHERE u.role = 'student'${studentFilterSql}

      ORDER BY u.id ASC
    `,
    params
  );

  return result.rows;
}

module.exports = {
  buildRiskProfile,
  ensurePredictionTable,
  fetchStudentMetrics,
};