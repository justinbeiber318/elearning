const db = require("../config/db");

function normalizeNumber(value) {
  return Number(value || 0);
}

function buildMentorStatus(lastActivityAt) {
  if (!lastActivityAt) {
    return "Chua co hoat dong";
  }

  const diffHours =
    (Date.now() - new Date(lastActivityAt).getTime()) / (1000 * 60 * 60);

  if (diffHours <= 48) {
    return "Dang hoat dong";
  }

  if (diffHours <= 24 * 7) {
    return "On dinh";
  }

  return "Can theo doi";
}

function buildMentorTableMissingMessage(err) {
  if (err?.code !== "42P01") {
    return null;
  }

  return "Bang mentor chua ton tai trong database. Hay import file seed/schema moi.";
}

exports.getMentorsOverview = async (req, res) => {
  try {
    const sql = `
      WITH assignment_stats AS (
        SELECT
          msa.mentor_id,
          COUNT(DISTINCT msa.course_id) FILTER (WHERE msa.status = 'active')::INT AS classes_count,
          COUNT(DISTINCT msa.student_id) FILTER (WHERE msa.status = 'active')::INT AS students_count,
          STRING_AGG(DISTINCT c.title, ', ' ORDER BY c.title)
            FILTER (WHERE msa.status = 'active') AS subjects
        FROM mentor_student_assignments msa
        LEFT JOIN courses c ON c.id = msa.course_id
        GROUP BY msa.mentor_id
      ),
      activity_stats AS (
        SELECT
          mal.mentor_id,
          COALESCE(SUM(mal.duration_minutes), 0)::INT AS total_minutes,
          COUNT(*)::INT AS activities_count,
          COUNT(*) FILTER (
            WHERE mal.activity_time >= NOW() - INTERVAL '7 days'
          )::INT AS activities_7d,
          MAX(mal.activity_time) AS last_activity_at
        FROM mentor_activity_logs mal
        GROUP BY mal.mentor_id
      )
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.created_at,
        COALESCE(a.classes_count, 0) AS classes_count,
        COALESCE(a.students_count, 0) AS students_count,
        COALESCE(a.subjects, 'Dang cap nhat') AS subjects,
        COALESCE(s.total_minutes, 0) AS total_minutes,
        COALESCE(s.activities_count, 0) AS activities_count,
        COALESCE(s.activities_7d, 0) AS activities_7d,
        s.last_activity_at
      FROM users u
      LEFT JOIN assignment_stats a ON a.mentor_id = u.id
      LEFT JOIN activity_stats s ON s.mentor_id = u.id
      WHERE u.role = 'mentor'
      ORDER BY COALESCE(s.last_activity_at, u.created_at) DESC, u.id ASC
    `;

    const result = await db.query(sql);

    const mentors = result.rows.map((row) => {
      const totalMinutes = normalizeNumber(row.total_minutes);

      return {
        id: row.id,
        full_name: row.full_name,
        email: row.email,
        created_at: row.created_at,
        subject: row.subjects,
        classes_count: normalizeNumber(row.classes_count),
        students_count: normalizeNumber(row.students_count),
        total_minutes: totalMinutes,
        total_hours: Number((totalMinutes / 60).toFixed(1)),
        activities_count: normalizeNumber(row.activities_count),
        activities_7d: normalizeNumber(row.activities_7d),
        last_activity_at: row.last_activity_at,
        status: buildMentorStatus(row.last_activity_at),
      };
    });

    return res.json({
      success: true,
      mentors,
    });
  } catch (err) {
    console.error("Loi lay tong quan mentor:", err);

    const mentorTableMessage = buildMentorTableMissingMessage(err);

    return res.status(500).json({
      success: false,
      message: mentorTableMessage || "Khong the lay tong quan mentor",
      error: err.message,
    });
  }
};

exports.getMentorDetail = async (req, res) => {
  try {
    const mentorId = Number(req.params.id);

    if (!Number.isFinite(mentorId)) {
      return res.status(400).json({
        success: false,
        message: "mentor id khong hop le",
      });
    }

    const summarySql = `
      WITH assignment_stats AS (
        SELECT
          msa.mentor_id,
          COUNT(DISTINCT msa.course_id) FILTER (WHERE msa.status = 'active')::INT AS active_courses,
          COUNT(DISTINCT msa.student_id) FILTER (WHERE msa.status = 'active')::INT AS active_students,
          COUNT(DISTINCT msa.student_id)::INT AS total_students
        FROM mentor_student_assignments msa
        GROUP BY msa.mentor_id
      ),
      activity_stats AS (
        SELECT
          mal.mentor_id,
          COALESCE(SUM(mal.duration_minutes), 0)::INT AS total_minutes,
          COUNT(*)::INT AS activities_count,
          COUNT(*) FILTER (
            WHERE mal.activity_time >= NOW() - INTERVAL '7 days'
          )::INT AS activities_7d,
          MAX(mal.activity_time) AS last_activity_at
        FROM mentor_activity_logs mal
        GROUP BY mal.mentor_id
      )
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.created_at,
        COALESCE(a.active_courses, 0) AS active_courses,
        COALESCE(a.active_students, 0) AS active_students,
        COALESCE(a.total_students, 0) AS total_students,
        COALESCE(s.total_minutes, 0) AS total_minutes,
        COALESCE(s.activities_count, 0) AS activities_count,
        COALESCE(s.activities_7d, 0) AS activities_7d,
        s.last_activity_at
      FROM users u
      LEFT JOIN assignment_stats a ON a.mentor_id = u.id
      LEFT JOIN activity_stats s ON s.mentor_id = u.id
      WHERE u.id = $1 AND u.role = 'mentor'
      LIMIT 1
    `;

    const summaryResult = await db.query(summarySql, [mentorId]);

    if (summaryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay mentor",
      });
    }

    const mentor = summaryResult.rows[0];

    const studentsSql = `
      WITH latest_predictions AS (
        SELECT DISTINCT ON (sp.user_id)
          sp.user_id,
          sp.risk_score,
          sp.risk_level,
          sp.completion_rate,
          sp.recommended_action
        FROM student_predictions sp
        ORDER BY sp.user_id, sp.prediction_date DESC
      )
      SELECT
        msa.id,
        msa.student_id,
        msa.course_id,
        msa.assigned_at,
        msa.status,
        msa.note,
        s.full_name,
        s.email,
        c.title AS course_title,
        c.slug AS course_slug,
        lp.risk_score,
        lp.risk_level,
        lp.completion_rate,
        lp.recommended_action
      FROM mentor_student_assignments msa
      JOIN users s ON s.id = msa.student_id
      LEFT JOIN courses c ON c.id = msa.course_id
      LEFT JOIN latest_predictions lp ON lp.user_id = msa.student_id
      WHERE msa.mentor_id = $1
      ORDER BY
        CASE msa.status
          WHEN 'active' THEN 0
          WHEN 'paused' THEN 1
          ELSE 2
        END,
        COALESCE(lp.risk_score, 0) DESC,
        s.full_name ASC
    `;

    const coursesSql = `
      SELECT
        c.id AS course_id,
        c.title,
        c.slug,
        COUNT(DISTINCT msa.student_id)::INT AS students_count,
        MIN(msa.assigned_at) AS assigned_since,
        STRING_AGG(DISTINCT u.full_name, ', ' ORDER BY u.full_name) AS student_names
      FROM mentor_student_assignments msa
      JOIN courses c ON c.id = msa.course_id
      JOIN users u ON u.id = msa.student_id
      WHERE msa.mentor_id = $1
      GROUP BY c.id, c.title, c.slug
      ORDER BY students_count DESC, c.title ASC
    `;

    const activitiesSql = `
      SELECT
        mal.id,
        mal.activity_type,
        mal.title,
        mal.details,
        mal.duration_minutes,
        mal.activity_time,
        student.full_name AS student_name,
        c.title AS course_title
      FROM mentor_activity_logs mal
      LEFT JOIN users student ON student.id = mal.student_id
      LEFT JOIN courses c ON c.id = mal.course_id
      WHERE mal.mentor_id = $1
      ORDER BY mal.activity_time DESC, mal.id DESC
      LIMIT 12
    `;

    const breakdownSql = `
      SELECT
        activity_type,
        COUNT(*)::INT AS total_count,
        COALESCE(SUM(duration_minutes), 0)::INT AS total_minutes
      FROM mentor_activity_logs
      WHERE mentor_id = $1
      GROUP BY activity_type
      ORDER BY total_minutes DESC, total_count DESC, activity_type ASC
    `;

    const [studentsResult, coursesResult, activitiesResult, breakdownResult] =
      await Promise.all([
        db.query(studentsSql, [mentorId]),
        db.query(coursesSql, [mentorId]),
        db.query(activitiesSql, [mentorId]),
        db.query(breakdownSql, [mentorId]),
      ]);

    const totalMinutes = normalizeNumber(mentor.total_minutes);

    return res.json({
      success: true,
      mentor: {
        id: mentor.id,
        full_name: mentor.full_name,
        email: mentor.email,
        created_at: mentor.created_at,
        status: buildMentorStatus(mentor.last_activity_at),
      },
      summary: {
        active_courses: normalizeNumber(mentor.active_courses),
        active_students: normalizeNumber(mentor.active_students),
        total_students: normalizeNumber(mentor.total_students),
        total_minutes: totalMinutes,
        total_hours: Number((totalMinutes / 60).toFixed(1)),
        activities_count: normalizeNumber(mentor.activities_count),
        activities_7d: normalizeNumber(mentor.activities_7d),
        last_activity_at: mentor.last_activity_at,
      },
      students: studentsResult.rows.map((row) => ({
        id: row.id,
        student_id: row.student_id,
        full_name: row.full_name,
        email: row.email,
        course_id: row.course_id,
        course_title: row.course_title,
        course_slug: row.course_slug,
        assigned_at: row.assigned_at,
        status: row.status,
        note: row.note,
        risk_score: normalizeNumber(row.risk_score),
        risk_level: row.risk_level || "Chua co",
        completion_rate: normalizeNumber(row.completion_rate),
        recommended_action: row.recommended_action || "",
      })),
      courses: coursesResult.rows.map((row) => ({
        course_id: row.course_id,
        title: row.title,
        slug: row.slug,
        students_count: normalizeNumber(row.students_count),
        assigned_since: row.assigned_since,
        student_names: row.student_names || "",
      })),
      activities: activitiesResult.rows.map((row) => ({
        id: row.id,
        activity_type: row.activity_type,
        title: row.title,
        details: row.details,
        duration_minutes: normalizeNumber(row.duration_minutes),
        activity_time: row.activity_time,
        student_name: row.student_name || "",
        course_title: row.course_title || "",
      })),
      activity_breakdown: breakdownResult.rows.map((row) => ({
        activity_type: row.activity_type,
        total_count: normalizeNumber(row.total_count),
        total_minutes: normalizeNumber(row.total_minutes),
      })),
    });
  } catch (err) {
    console.error("Loi lay chi tiet mentor:", err);

    const mentorTableMessage = buildMentorTableMissingMessage(err);

    return res.status(500).json({
      success: false,
      message: mentorTableMessage || "Khong the lay chi tiet mentor",
      error: err.message,
    });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const sql = `
      SELECT id, full_name, email, role, created_at
      FROM users
      WHERE role = 'student'
      ORDER BY id DESC
    `;

    const result = await db.query(sql);

    return res.json({
      success: true,
      students: result.rows,
    });
  } catch (err) {
    console.error("Loi lay danh sach hoc vien:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay danh sach hoc vien",
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const sql = `
      SELECT id, full_name, email, role, created_at
      FROM users
      ORDER BY id DESC
    `;

    const result = await db.query(sql);

    return res.json({
      success: true,
      users: result.rows,
    });
  } catch (err) {
    console.error("Loi lay danh sach nguoi dung:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay danh sach nguoi dung",
    });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const id = Number(req.params.id); // 🔥 FIX
    const { role } = req.body;

    const allowedRoles = ["student", "mentor", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role khong hop le",
      });
    }

    const sql = `
      UPDATE users
      SET role = $1
      WHERE id = $2
      RETURNING *
    `;

    const result = await db.query(sql, [role, id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay nguoi dung",
      });
    }

    return res.json({
      success: true,
      message: "Cap nhat role thanh cong",
    });
  } catch (err) {
    console.error("Loi cap nhat role:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the cap nhat role",
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id); // 🔥 FIX

    const sql = `
      DELETE FROM users
      WHERE id = $1
      RETURNING *
    `;

    const result = await db.query(sql, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay nguoi dung",
      });
    }

    return res.json({
      success: true,
      message: "Xoa nguoi dung thanh cong",
    });
  } catch (err) {
    console.error("Loi xoa nguoi dung:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the xoa nguoi dung",
    });
  }
};
