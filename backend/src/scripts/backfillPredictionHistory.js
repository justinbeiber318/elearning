const db = require("../config/db");

const promiseDb = db.promise();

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

function getInactiveDays(student, predictionDate) {
  const latestActivity = getMostRecentActivityDate(student);
  if (!latestActivity) return 999;

  const ref = new Date(`${predictionDate}T23:59:59`);
  return Math.max(
    0,
    Math.floor((ref.getTime() - latestActivity.getTime()) / (1000 * 60 * 60 * 24))
  );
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

function buildRiskProfileForDate(student, predictionDate) {
  const inactiveDays = getInactiveDays(student, predictionDate);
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
    reasons.push(`Tần suất quay lại hệ thống đang giảm (${inactiveDays} ngày)`);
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
    reasons.push(`Tổng thời lượng học 7 ngày chỉ khoảng ${learningMinutes7d} phút`);
  } else if (learningTime7d < 3600) {
    riskScore += 8;
    reasons.push(`Thời lượng học 7 ngày còn thấp (${learningMinutes7d} phút)`);
  }

  if (submissionCount === 0) {
    riskScore += 8;
    reasons.push("Chưa có bài nộp thực hành để đánh giá tiến độ");
  } else {
    if (failedCount > passedCount) {
      riskScore += 12;
      reasons.push(`Tỷ lệ bài chưa đạt cao (${failedCount}/${submissionCount} bài)`);
    } else if (completionRate < 50) {
      riskScore += 6;
      reasons.push(`Tỷ lệ hoàn thành bài thực hành mới đạt ${completionRate}%`);
    }
  }

  riskScore = Math.min(100, riskScore);

  let riskLevel = "Thap";
  if (riskScore >= 60) riskLevel = "Cao";
  else if (riskScore >= 30) riskLevel = "Trung binh";

  return {
    user_id: student.id,
    risk_score: riskScore,
    risk_level: riskLevel,
    reasons,
    recommended_action: getRecommendedAction(riskLevel, reasons),
    inactive_days: inactiveDays,
    login_count: loginCount,
    login_7d: login7d,
    session_count: sessionCount,
    session_7d: session7d,
    total_learning_time: totalLearningTime,
    learning_time_7d: learningTime7d,
    submission_count: submissionCount,
    passed_count: passedCount,
    failed_count: failedCount,
    completion_rate: completionRate,
  };
}

async function ensurePredictionTable() {
  await promiseDb.query(`
    CREATE TABLE IF NOT EXISTS student_predictions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      prediction_date DATE NOT NULL,
      risk_score INT NOT NULL DEFAULT 0,
      risk_level VARCHAR(20) NOT NULL DEFAULT 'Thap',
      reasons_json TEXT NULL,
      recommended_action VARCHAR(255) NULL,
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
      predicted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_user_prediction_day (user_id, prediction_date),
      INDEX idx_prediction_date (prediction_date),
      INDEX idx_prediction_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

async function fetchMetricsForDate(predictionDate) {
  const params = Array(8).fill(predictionDate);

  const [rows] = await promiseDb.query(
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
        WHERE login_time < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY user_id
      ) AS login_all ON login_all.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS login_7d
        FROM login_logs
        WHERE login_time >= DATE_SUB(?, INTERVAL 6 DAY)
          AND login_time < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY user_id
      ) AS login_7d ON login_7d.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS session_count,
          COALESCE(SUM(duration_seconds), 0) AS total_learning_time,
          MAX(COALESCE(end_time, start_time)) AS last_session_at
        FROM lesson_sessions
        WHERE start_time < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY user_id
      ) AS session_all ON session_all.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS session_7d,
          COALESCE(SUM(duration_seconds), 0) AS learning_time_7d
        FROM lesson_sessions
        WHERE start_time >= DATE_SUB(?, INTERVAL 6 DAY)
          AND start_time < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY user_id
      ) AS session_7d ON session_7d.user_id = u.id

      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*) AS submission_count,
          SUM(CASE WHEN status = 'passed' THEN 1 ELSE 0 END) AS passed_count,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
          MAX(submitted_at) AS last_submission_at
        FROM lesson_submissions
        WHERE submitted_at < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY user_id
      ) AS submission_all ON submission_all.user_id = u.id

      WHERE u.role = 'student'
      ORDER BY u.id ASC
    `,
    params
  );

  return rows;
}

async function saveSnapshot(profile, predictionDate) {
  await promiseDb.query(
    `
      INSERT INTO student_predictions (
        user_id,
        prediction_date,
        risk_score,
        risk_level,
        reasons_json,
        recommended_action,
        inactive_days,
        login_count,
        login_7d,
        session_count,
        session_7d,
        total_learning_time,
        learning_time_7d,
        submission_count,
        passed_count,
        failed_count,
        completion_rate,
        predicted_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        risk_score = VALUES(risk_score),
        risk_level = VALUES(risk_level),
        reasons_json = VALUES(reasons_json),
        recommended_action = VALUES(recommended_action),
        inactive_days = VALUES(inactive_days),
        login_count = VALUES(login_count),
        login_7d = VALUES(login_7d),
        session_count = VALUES(session_count),
        session_7d = VALUES(session_7d),
        total_learning_time = VALUES(total_learning_time),
        learning_time_7d = VALUES(learning_time_7d),
        submission_count = VALUES(submission_count),
        passed_count = VALUES(passed_count),
        failed_count = VALUES(failed_count),
        completion_rate = VALUES(completion_rate),
        predicted_at = NOW()
    `,
    [
      profile.user_id,
      predictionDate,
      profile.risk_score,
      profile.risk_level,
      JSON.stringify(profile.reasons || []),
      profile.recommended_action,
      profile.inactive_days,
      profile.login_count,
      profile.login_7d,
      profile.session_count,
      profile.session_7d,
      profile.total_learning_time,
      profile.learning_time_7d,
      profile.submission_count,
      profile.passed_count,
      profile.failed_count,
      profile.completion_rate,
    ]
  );
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

async function run() {
  await ensurePredictionTable();

  const days = Number(process.argv[2] || 30);
  const today = new Date();
  const start = new Date();
  start.setDate(today.getDate() - (days - 1));

  let totalInserted = 0;

  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const predictionDate = formatDate(d);
    const metrics = await fetchMetricsForDate(predictionDate);

    for (const student of metrics) {
      const profile = buildRiskProfileForDate(student, predictionDate);
      await saveSnapshot(profile, predictionDate);
      totalInserted += 1;
    }

    console.log(`Done ${predictionDate}: ${metrics.length} students`);
  }

  console.log(`Backfill xong. Total snapshot rows upserted: ${totalInserted}`);
  process.exit(0);
}

run().catch((error) => {
  console.error("Backfill loi:", error);
  process.exit(1);
});