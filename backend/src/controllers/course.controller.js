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