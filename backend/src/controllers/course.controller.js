const db = require("../config/db");

exports.getAllCourses = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM courses ORDER BY id DESC");

    return res.json({
      success: true,
      courses: result.rows,
    });
  } catch (err) {
    console.error("Loi lay danh sach khoa hoc:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the lay danh sach khoa hoc",
    });
  }
};

exports.getStudentCourses = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({ success: false, message: "userId khong hop le" });
    }

    const result = await db.query(
      `
        SELECT
          c.*,
          COUNT(l.id)::INT AS total_lessons,
          COUNT(lp.id) FILTER (WHERE lp.status = 'completed')::INT AS completed_lessons
        FROM courses c
        LEFT JOIN lessons l ON l.course_id = c.id
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
        WHERE c.id IN (
          SELECT course_id
          FROM mentor_student_assignments
          WHERE student_id = $1 AND status = 'active'
        )
        GROUP BY c.id
        ORDER BY c.id ASC
      `,
      [userId]
    );

    return res.json({
      success: true,
      courses: result.rows.map((course) => {
        const totalLessons = Number(course.total_lessons || 0);
        const completedLessons = Number(course.completed_lessons || 0);
        return {
          ...course,
          lessons_count: totalLessons,
          progress: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
          lessons: completedLessons,
          totalLessons,
        };
      }),
    });
  } catch (err) {
    console.error("Loi lay khoa hoc cua hoc vien:", err);
    return res.status(500).json({ success: false, message: "Khong the lay khoa hoc cua hoc vien" });
  }
};

exports.getStudentCourseProgress = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId < 1) {
      return res.status(400).json({ success: false, message: "userId khong hop le" });
    }

    const result = await db.query(
      `
        SELECT
          c.id,
          c.title,
          c.duration,
          c.level,
          COUNT(l.id)::INT AS total_lessons,
          COUNT(lp.id) FILTER (WHERE lp.status = 'completed')::INT AS completed_lessons
        FROM mentor_student_assignments msa
        JOIN courses c ON c.id = msa.course_id
        LEFT JOIN lessons l ON l.course_id = c.id
        LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
        WHERE msa.student_id = $1 AND msa.status = 'active'
        GROUP BY c.id, c.title, c.duration, c.level
        ORDER BY c.title ASC
      `,
      [userId]
    );

    return res.json({
      success: true,
      courses: result.rows.map((course) => {
        const totalLessons = Number(course.total_lessons || 0);
        const completedLessons = Number(course.completed_lessons || 0);
        return {
          ...course,
          totalLessons,
          lessonsCompleted: completedLessons,
          progress: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
        };
      }),
    });
  } catch (err) {
    console.error("Loi lay tien do khoa hoc:", err);
    return res.status(500).json({ success: false, message: "Khong the lay tien do khoa hoc" });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const {
      title, slug, category, price,
      level, duration, lessons_count,
      students_count, rating, image, description
    } = req.body;

    if (!title || !slug) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap title va slug",
      });
    }

    const check = await db.query(
      "SELECT id FROM courses WHERE slug = $1",
      [slug]
    );

    if (check.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Slug da ton tai",
      });
    }

    const insertSql = `
      INSERT INTO courses
      (title, slug, category, price, level, duration, lessons_count, students_count, rating, image, description)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id
    `;

    const result = await db.query(insertSql, [
      title,
      slug,
      category || "",
      price || 0,
      level || "",
      duration || "",
      lessons_count || 0,
      students_count || 0,
      rating || 0,
      image || "",
      description || "",
    ]);

    return res.status(201).json({
      success: true,
      message: "Them khoa hoc thanh cong",
      courseId: result.rows[0].id,
    });

  } catch (err) {
    console.error("Loi them khoa hoc:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the them khoa hoc",
    });
  }
};