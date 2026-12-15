const db = require("../config/db");
const { refreshRiskSnapshotForUser } = require("../services/riskPrediction.service");

function parseUserId(value) {
  if (value === undefined || value === null || value === "") {
    return { userId: null, valid: true };
  }

  const userId = Number(value);
  return {
    userId,
    valid: Number.isInteger(userId) && userId > 0,
  };
}

async function loadCourseLessons(courseId, userId) {
  const result = await db.query(
    `
      WITH ordered_lessons AS (
        SELECT
          id,
          LAG(id) OVER (PARTITION BY course_id ORDER BY lesson_order) AS previous_lesson_id,
          LEAD(id) OVER (PARTITION BY course_id ORDER BY lesson_order) AS next_lesson_id
        FROM lessons
        WHERE course_id = $1
      )
      SELECT
        l.id,
        l.lesson_code,
        l.course_id,
        l.title,
        l.duration,
        l.lesson_order,
        l.has_practice,
        ol.previous_lesson_id,
        ol.next_lesson_id,
        COALESCE(progress.status = 'completed', FALSE) AS completed,
        EXISTS (
          SELECT 1
          FROM lesson_prerequisites lp
          LEFT JOIN lesson_progress prerequisite_progress
            ON prerequisite_progress.lesson_id = lp.prerequisite_lesson_id
            AND prerequisite_progress.user_id = $2
          WHERE lp.lesson_id = l.id
            AND COALESCE(prerequisite_progress.status, '') <> 'completed'
        ) AS is_locked,
        COALESCE((
          SELECT json_agg(
            json_build_object(
              'id', prerequisite.id,
              'title', prerequisite.title,
              'completed', COALESCE(prerequisite_progress.status = 'completed', FALSE)
            )
            ORDER BY prerequisite.lesson_order
          )
          FROM lesson_prerequisites lp
          JOIN lessons prerequisite ON prerequisite.id = lp.prerequisite_lesson_id
          LEFT JOIN lesson_progress prerequisite_progress
            ON prerequisite_progress.lesson_id = prerequisite.id
            AND prerequisite_progress.user_id = $2
          WHERE lp.lesson_id = l.id
        ), '[]'::json) AS prerequisites
      FROM lessons l
      JOIN ordered_lessons ol ON ol.id = l.id
      LEFT JOIN lesson_progress progress
        ON progress.lesson_id = l.id
        AND progress.user_id = $2
      WHERE l.course_id = $1
      ORDER BY l.lesson_order, l.id
    `,
    [courseId, userId]
  );

  return result.rows;
}

exports.getLessonsByCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const { userId, valid } = parseUserId(req.query.user_id);

    if (!Number.isInteger(courseId) || courseId < 1 || !valid) {
      return res.status(400).json({
        success: false,
        message: "Course ID hoac user_id khong hop le",
      });
    }

    const lessons = await loadCourseLessons(courseId, userId);

    return res.json({
      success: true,
      lessons,
    });
  } catch (err) {
    console.error("Loi lay danh sach lesson:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay danh sach lesson",
    });
  }
};

exports.getLessonById = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const parsedLessonId = Number(lessonId);
    const { userId, valid } = parseUserId(req.query.user_id);

    if (!Number.isInteger(parsedLessonId) || parsedLessonId < 1 || !valid) {
      return res.status(400).json({
        success: false,
        message: "Lesson ID hoac user_id khong hop le",
      });
    }

    const sql = `
      SELECT 
        l.id,
        l.lesson_code,
        l.course_id,
        l.title,
        l.duration,
        l.video_url,
        l.content,
        l.lesson_order,
        l.has_practice,
        c.title AS course_title,
        c.slug AS course_slug
      FROM lessons l
      JOIN courses c ON l.course_id = c.id
      WHERE l.id = $1
      LIMIT 1
    `;

    const result = await db.query(sql, [parsedLessonId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay lesson",
      });
    }

    const lesson = result.rows[0];
    const courseLessons = await loadCourseLessons(lesson.course_id, userId);
    const lessonStatus = courseLessons.find((item) => item.id === lesson.id);

    if (userId && lessonStatus?.is_locked) {
      return res.status(403).json({
        success: false,
        message: "Hay hoan thanh bai tien quyet truoc khi mo bai hoc nay",
        prerequisites: lessonStatus.prerequisites,
      });
    }

    const [sectionsResult, practiceResult] = await Promise.all([
      db.query(
        `
          SELECT id, section_order, title, section_type, content, media_url
          FROM lesson_sections
          WHERE lesson_id = $1
          ORDER BY section_order, id
        `,
        [parsedLessonId]
      ),
      db.query(
        `
          SELECT
            p.language,
            p.starter_code,
            p.expected_keyword,
            COALESCE(
              json_agg(
                json_build_object(
                  'input_text', tc.input_text,
                  'expected_text', tc.expected_text
                )
                ORDER BY tc.case_order
              ) FILTER (WHERE tc.id IS NOT NULL),
              '[]'::json
            ) AS test_cases
          FROM lesson_practices p
          LEFT JOIN practice_test_cases tc ON tc.practice_id = p.id
          WHERE p.lesson_id = $1
          GROUP BY p.id
        `,
        [parsedLessonId]
      ),
    ]);

    lesson.sections = sectionsResult.rows;
    lesson.completed = Boolean(lessonStatus?.completed);
    lesson.prerequisites = lessonStatus?.prerequisites || [];
    lesson.previous_lesson_id = lessonStatus?.previous_lesson_id || null;
    lesson.next_lesson_id = lessonStatus?.next_lesson_id || null;
    lesson.course_lessons = courseLessons;
    lesson.practice = practiceResult.rows[0] || null;

    if (!userId) {
      return res.json({ success: true, lesson });
    }

    const insertSessionSql = `
      INSERT INTO lesson_sessions (user_id, lesson_id, start_time)
      VALUES ($1, $2, NOW())
      RETURNING id
    `;

    const sessionResult = await db.query(insertSessionSql, [userId, parsedLessonId]);

    return res.json({
      success: true,
      lesson,
      session_id: sessionResult.rows[0].id,
    });

  } catch (err) {
    console.error("Loi lay lesson:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay lesson",
    });
  }
};

exports.completeLesson = async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const { userId, valid } = parseUserId(req.body.user_id);

    if (!Number.isInteger(lessonId) || lessonId < 1 || !valid || !userId) {
      return res.status(400).json({
        success: false,
        message: "Lesson ID va user_id hop le la bat buoc",
      });
    }

    const lessonResult = await db.query(
      "SELECT course_id FROM lessons WHERE id = $1",
      [lessonId]
    );

    if (lessonResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay lesson",
      });
    }

    const courseLessons = await loadCourseLessons(
      lessonResult.rows[0].course_id,
      userId
    );
    const lessonStatus = courseLessons.find((item) => item.id === lessonId);

    if (lessonStatus?.is_locked) {
      return res.status(409).json({
        success: false,
        message: "Hay hoan thanh bai tien quyet truoc",
        prerequisites: lessonStatus.prerequisites,
      });
    }

    await db.query(
      `
        INSERT INTO lesson_progress (user_id, lesson_id, status, completed_at, updated_at)
        VALUES ($1, $2, 'completed', NOW(), NOW())
        ON CONFLICT (user_id, lesson_id)
        DO UPDATE SET status = 'completed', completed_at = NOW(), updated_at = NOW()
      `,
      [userId, lessonId]
    );

    return res.json({
      success: true,
      message: "Da danh dau hoan thanh bai hoc",
    });
  } catch (err) {
    console.error("Loi cap nhat tien do lesson:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the cap nhat tien do lesson",
    });
  }
};

exports.endLessonSession = async (req, res) => {
  try {
    const { session_id } = req.body;

    if (!session_id) {
      return res.status(400).json({
        success: false,
        message: "Thieu session_id",
      });
    }

    const findSql = `
      SELECT id, user_id, start_time
      FROM lesson_sessions
      WHERE id = $1
    `;

    const findResult = await db.query(findSql, [session_id]);

    if (findResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay phien hoc",
      });
    }

    const session = findResult.rows[0];

    const updateSql = `
      UPDATE lesson_sessions
      SET
        end_time = NOW(),
        duration_seconds = EXTRACT(EPOCH FROM (NOW() - start_time))
      WHERE id = $1
    `;

    await db.query(updateSql, [session_id]);

    refreshRiskSnapshotForUser(session.user_id).catch(() => {});

    return res.json({
      success: true,
      message: "Ket thuc phien hoc thanh cong",
    });

  } catch (err) {
    console.error("Loi ket thuc session:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the ket thuc phien hoc",
    });
  }
};