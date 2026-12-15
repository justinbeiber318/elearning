const db = require("../config/db");
const { refreshRiskSnapshotForUser } = require("../services/riskPrediction.service");

exports.getLessonPractice = async (req, res) => {
  try {
    const { lessonId } = req.params;

    const sql = `
      SELECT 
        lp.id,
        lp.lesson_id,
        lp.language,
        lp.starter_code,
        lp.expected_keyword
      FROM lesson_practices lp
      WHERE lp.lesson_id = $1
      LIMIT 1
    `;

    const result = await db.query(sql, [lessonId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lesson nay khong co practice",
      });
    }

    return res.json({
      success: true,
      practice: result.rows[0],
    });
  } catch (err) {
    console.error("Loi lay practice:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay bai thuc hanh",
    });
  }
};

exports.checkPractice = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({
        success: false,
        message: "Thieu userId hoac code",
      });
    }

    const sql = `
      SELECT 
        lp.id,
        lp.expected_keyword
      FROM lesson_practices lp
      WHERE lp.lesson_id = $1
      LIMIT 1
    `;

    const result = await db.query(sql, [lessonId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay practice",
      });
    }

    const expectedKeyword = (result.rows[0].expected_keyword || "")
      .replace(/\s/g, "")
      .toLowerCase();

    const normalizedCode = (code || "")
      .replace(/\s/g, "")
      .toLowerCase();

    const passed = normalizedCode.includes(expectedKeyword);

    const resultMessage = passed
      ? "Bai lam hop le"
      : "Code chua dung yeu cau, kiem tra lai";

    // ⚠️ PostgreSQL không có ON DUPLICATE KEY → dùng ON CONFLICT
    const saveSql = `
      INSERT INTO lesson_submissions 
        (user_id, lesson_id, submitted_code, status, result_message)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (user_id, lesson_id)
      DO UPDATE SET
        submitted_code = EXCLUDED.submitted_code,
        status = EXCLUDED.status,
        result_message = EXCLUDED.result_message,
        submitted_at = CURRENT_TIMESTAMP
    `;

    await db.query(saveSql, [
      userId,
      lessonId,
      code,
      passed ? "passed" : "failed",
      resultMessage,
    ]);

    refreshRiskSnapshotForUser(userId).catch((predictErr) => {
      console.error("Loi refresh risk sau nop bai:", predictErr.message);
    });

    return res.json({
      success: true,
      passed,
      message: resultMessage,
    });
  } catch (err) {
    console.error("Loi check practice:", err);
    return res.status(500).json({
      success: false,
      message: "Loi server",
    });
  }
};

exports.getSubmissionByLessonAndUser = async (req, res) => {
  try {
    const { lessonId, userId } = req.params;

    const sql = `
      SELECT id, user_id, lesson_id, submitted_code, status, result_message, submitted_at
      FROM lesson_submissions
      WHERE lesson_id = $1 AND user_id = $2
      LIMIT 1
    `;

    const result = await db.query(sql, [lessonId, userId]);

    return res.json({
      success: true,
      submission: result.rows[0] || null,
    });
  } catch (err) {
    console.error("Loi lay submission:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay bai da nop",
    });
  }
};