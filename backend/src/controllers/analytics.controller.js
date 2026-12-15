const db = require("../config/db");

const { predictHighRisk7d } = require("../services/mlRisk.service");

async function getAdminActivity(req, res) {
  try {
    const result = await db.query(`
      SELECT
        DATE(login_time) AS date,
        COUNT(*)::INT AS visitors
      FROM login_logs
      WHERE login_time >= NOW() - INTERVAL '7 days'
      GROUP BY DATE(login_time)
      ORDER BY DATE(login_time) ASC
    `);

    const trafficData = result.rows.map((item) => ({
      name: new Date(item.date).toLocaleDateString("vi-VN", {
        weekday: "short",
      }),
      visitors: Number(item.visitors || 0),
    }));

    return res.json({
      success: true,
      trafficData,
    });
  } catch (err) {
    console.error("Loi getAdminActivity:", err);

    return res.status(500).json({
      success: false,
      message: "Khong the lay du lieu activity",
      error: err.message,
    });
  }
}

async function getRecentActivities(req, res) {
  try {
    const loginResult = await db.query(`
      SELECT
        u.full_name AS user_name,
        'login' AS type,
        l.login_time AS created_at,
        CONCAT(u.full_name, ' vua dang nhap he thong') AS text
      FROM login_logs l
      JOIN users u ON u.id = l.user_id
      ORDER BY l.login_time DESC
      LIMIT 5
    `);

    const sessionResult = await db.query(`
      SELECT
        u.full_name AS user_name,
        'session' AS type,
        s.start_time AS created_at,
        CONCAT(
          u.full_name,
          ' bat dau phien hoc',
          CASE
            WHEN s.lesson_id IS NOT NULL
              THEN CONCAT(' (Lesson ID: ', s.lesson_id, ')')
            ELSE ''
          END
        ) AS text
      FROM lesson_sessions s
      JOIN users u ON u.id = s.user_id
      ORDER BY s.start_time DESC
      LIMIT 5
    `);

    const merged = [...loginResult.rows, ...sessionResult.rows]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 8);

    return res.json({
      success: true,
      activities: merged,
    });
  } catch (err) {
    console.error("Loi getRecentActivities:", err);

    return res.status(500).json({
      success: false,
      message: "Khong the lay recent activities",
      error: err.message,
    });
  }
}

async function getLatestRiskStudents(userId = null) {
  const params = [];
  let userFilter = "";

  if (userId) {
    params.push(userId);
    userFilter = `AND u.id = $1`;
  }

  const result = await db.query(
    `
    WITH latest_predictions AS (
      SELECT DISTINCT ON (sp.user_id)
        sp.*
      FROM student_predictions sp
      ORDER BY sp.user_id, sp.prediction_date DESC
    )
    SELECT
      u.id,
      u.id AS user_id,
      u.full_name,
      u.email,

      lp.prediction_date,
      lp.risk_score,
      lp.risk_level,
      lp.risk_level AS risk,

      lp.reasons_json,
      lp.recommended_action,

      lp.inactive_days,
      lp.login_count,
      lp.login_7d,
      lp.session_count,
      lp.session_7d,
      lp.total_learning_time,
      lp.learning_time_7d,
      lp.submission_count,
      lp.passed_count,
      lp.failed_count,
      lp.completion_rate,
      lp.predicted_at
    FROM latest_predictions lp
    JOIN users u ON u.id = lp.user_id
    WHERE u.role = 'student'
    ${userFilter}
    ORDER BY lp.risk_score DESC, u.id ASC
    `,
    params
  );

  return result.rows.map((row) => ({
    ...row,
    risk_score: Number(row.risk_score || 0),
    inactive_days: Number(row.inactive_days || 0),
    login_count: Number(row.login_count || 0),
    login_7d: Number(row.login_7d || 0),
    session_count: Number(row.session_count || 0),
    session_7d: Number(row.session_7d || 0),
    total_learning_time: Number(row.total_learning_time || 0),
    learning_time_7d: Number(row.learning_time_7d || 0),
    submission_count: Number(row.submission_count || 0),
    passed_count: Number(row.passed_count || 0),
    failed_count: Number(row.failed_count || 0),
    completion_rate: Number(row.completion_rate || 0),
  }));
}

function fallbackPredictHighRisk7d(student) {
  const riskScore = Number(student.risk_score || 0);
  const inactiveDays = Number(student.inactive_days || 0);
  const login7d = Number(student.login_7d || 0);
  const session7d = Number(student.session_7d || 0);
  const completionRate = Number(student.completion_rate || 0);
  const failedCount = Number(student.failed_count || 0);

  let probability = 0.08;

  probability += riskScore / 120;

  if (inactiveDays >= 14) probability += 0.22;
  else if (inactiveDays >= 7) probability += 0.14;
  else if (inactiveDays >= 3) probability += 0.07;

  if (login7d === 0) probability += 0.1;
  else if (login7d <= 1) probability += 0.05;

  if (session7d === 0) probability += 0.1;
  else if (session7d <= 1) probability += 0.05;

  if (completionRate < 40) probability += 0.08;
  if (failedCount >= 3) probability += 0.05;

  probability = Math.max(0.01, Math.min(0.99, probability));

  const highRisk = probability >= 0.6;

  const reasons = [];

  if (riskScore >= 60) reasons.push("Điểm rủi ro hiện tại cao");
  if (inactiveDays >= 7) reasons.push(`Không hoạt động ${inactiveDays} ngày`);
  if (login7d === 0) reasons.push("Không đăng nhập trong 7 ngày gần đây");
  if (session7d === 0) reasons.push("Không có phiên học trong 7 ngày gần đây");
  if (completionRate < 40) reasons.push("Tỷ lệ hoàn thành bài thấp");
  if (failedCount >= 3) reasons.push("Có nhiều bài làm chưa đạt");

  if (!reasons.length) {
    reasons.push("Hoạt động học tập tương đối ổn định");
  }

  return {
    ml_prediction_high_risk_7d: highRisk,
    ml_probability_high_risk_7d: Number(probability.toFixed(4)),

    ai_prediction_7d: highRisk ? "Có nguy cơ cao" : "Ít nguy cơ cao",
    ai_probability_7d: Number((probability * 100).toFixed(1)),
    ai_reasons: reasons,
    ai_reason_text: reasons.join(", "),
    ai_source: "fallback-rule",
  };
}

async function safePredictHighRisk7d(student) {
  const fallback = fallbackPredictHighRisk7d(student);

  try {
    if (typeof predictHighRisk7d !== "function") {
      return fallback;
    }

    const ml = await predictHighRisk7d({
      risk_score: student.risk_score,
      inactive_days: student.inactive_days,

      login_count: student.login_count,
      login_7d: student.login_7d,

      session_count: student.session_count,
      session_7d: student.session_7d,

      total_learning_time: student.total_learning_time,
      learning_time_7d: student.learning_time_7d,

      submission_count: student.submission_count,
      passed_count: student.passed_count,
      failed_count: student.failed_count,

      completion_rate: student.completion_rate,
    });

    let probability =
      ml?.ml_probability_high_risk_7d ??
      ml?.probability_high_risk_7d ??
      ml?.probability ??
      ml?.score ??
      fallback.ml_probability_high_risk_7d;

    probability = Number(probability);

    if (!Number.isFinite(probability)) {
      probability = fallback.ml_probability_high_risk_7d;
    }

    if (probability > 1) {
      probability = probability / 100;
    }

    probability = Math.max(0.01, Math.min(0.99, probability));

    // Fix: probability >= 60% thì luôn là nguy cơ cao.
    // Không để case "Ổn định" nhưng xác suất 99%.
    const prediction = probability >= 0.6;

    let reasons = Array.isArray(ml?.ai_reasons)
      ? ml.ai_reasons
      : Array.isArray(ml?.reasons)
      ? ml.reasons
      : [];

    // Nếu model không trả reasons thì tự sinh từ dữ liệu student.
    if (!reasons.length) {
      reasons = [];

      if (prediction) {
        reasons.push("AI dự đoán nguy cơ cao trong 7 ngày tới");
      }

      if (Number(student.risk_score || 0) >= 60) {
        reasons.push("Điểm rủi ro hiện tại cao");
      }

      if (Number(student.inactive_days || 0) >= 7) {
        reasons.push(`Không hoạt động ${student.inactive_days} ngày`);
      }

      if (Number(student.login_7d || 0) === 0) {
        reasons.push("Không đăng nhập trong 7 ngày gần đây");
      }

      if (Number(student.session_7d || 0) === 0) {
        reasons.push("Không có phiên học trong 7 ngày gần đây");
      }

      if (Number(student.completion_rate || 0) < 40) {
        reasons.push("Tỷ lệ hoàn thành bài thấp");
      }

      if (Number(student.failed_count || 0) >= 3) {
        reasons.push("Có nhiều bài làm chưa đạt");
      }

      if (!reasons.length) {
        reasons = fallback.ai_reasons || ["Model không trả lý do chi tiết"];
      }
    }

    return {
      ...student,
      ...ml,

      ml_prediction_high_risk_7d: prediction,
      ml_probability_high_risk_7d: Number(probability.toFixed(4)),

      ai_prediction_7d: prediction ? "Có nguy cơ cao" : "Ít nguy cơ cao",
      ai_probability_7d: Number((probability * 100).toFixed(1)),
      ai_reasons: reasons,
      ai_reason_text: reasons.join(", "),
      ai_source: "ml-model",
    };
  } catch (mlError) {
    console.error(`ML predict loi cho student ${student.id}:`, mlError.message);
    return fallback;
  }
}

async function getRiskStudents(req, res) {
  try {
    const userId = req.query?.user_id ? Number(req.query.user_id) : null;

    const students = await getLatestRiskStudents(userId);

    const studentsWithMl = await Promise.all(
      students.map(async (student) => {
        const ai = await safePredictHighRisk7d(student);

        return {
          ...student,
          ...ai,
        };
      })
    );

    return res.json({
      success: true,
      generated_at: new Date().toISOString(),
      students: studentsWithMl,
      data: studentsWithMl,
    });
  } catch (err) {
    console.error("Loi getRiskStudents:", err);

    return res.status(500).json({
      success: false,
      message: "Khong the tinh AI risk",
      error: err.message,
    });
  }
}

async function getRiskSummary(req, res) {
  try {
    const students = await getLatestRiskStudents(null);

    let low = 0;
    let medium = 0;
    let high = 0;
    let averageScore = 0;

    students.forEach((student) => {
      averageScore += Number(student.risk_score || 0);

      if (student.risk_level === "Cao") {
        high += 1;
      } else if (student.risk_level === "Trung binh") {
        medium += 1;
      } else {
        low += 1;
      }
    });

    averageScore = students.length
      ? Math.round(averageScore / students.length)
      : 0;

    return res.json({
      success: true,
      averageScore,
      totalStudents: students.length,
      riskDistribution: [
        { name: "Risk thap", value: low },
        { name: "Risk trung binh", value: medium },
        { name: "Risk cao", value: high },
      ],
      data: {
        total_students: students.length,
        low_risk: low,
        medium_risk: medium,
        high_risk: high,
        avg_risk_score: averageScore,
      },
    });
  } catch (err) {
    console.error("Loi getRiskSummary:", err);

    return res.status(500).json({
      success: false,
      message: "Khong the lay risk summary",
      error: err.message,
    });
  }
}

async function getPredictionHistory(req, res) {
  try {
    const userId = req.query?.user_id ? Number(req.query.user_id) : null;
    const daysRaw = req.query?.days ? Number(req.query.days) : 7;
    const days = Number.isFinite(daysRaw) && daysRaw > 0 ? daysRaw : 7;

    const params = [days];
    let userFilter = "";

    if (userId) {
      params.push(userId);
      userFilter = "AND sp.user_id = $2";
    }

    const result = await db.query(
      `
      SELECT
        sp.prediction_date,
        COUNT(*) FILTER (WHERE sp.risk_level = 'Thap')::INT AS low_risk,
        COUNT(*) FILTER (WHERE sp.risk_level = 'Trung binh')::INT AS medium_risk,
        COUNT(*) FILTER (WHERE sp.risk_level = 'Cao')::INT AS high_risk,
        ROUND(AVG(sp.risk_score), 2)::FLOAT AS avg_risk_score
      FROM student_predictions sp
      JOIN users u ON u.id = sp.user_id
      WHERE u.role = 'student'
        AND sp.prediction_date >= CURRENT_DATE - ($1::INT - 1)
        ${userFilter}
      GROUP BY sp.prediction_date
      ORDER BY sp.prediction_date ASC
      `,
      params
    );

    const history = result.rows.map((row) => ({
      prediction_date: row.prediction_date,
      date: row.prediction_date,
      low_risk: Number(row.low_risk || 0),
      medium_risk: Number(row.medium_risk || 0),
      high_risk: Number(row.high_risk || 0),
      avg_risk_score: Number(row.avg_risk_score || 0),
      name: new Date(row.prediction_date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      }),
    }));

    return res.json({
      success: true,
      days,
      history,
      data: history,
    });
  } catch (err) {
    console.error("Loi getPredictionHistory:", err);

    return res.status(500).json({
      success: false,
      message: "Khong the lay prediction history",
      error: err.message,
    });
  }
}

module.exports = {
  getAdminActivity,
  getRecentActivities,
  getRiskStudents,
  getRiskSummary,
  getPredictionHistory,
};