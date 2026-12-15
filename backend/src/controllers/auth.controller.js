const db = require("../config/db");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap email va mat khau",
      });
    }

    const result = await db.query(
      "SELECT * FROM users WHERE email = $1 AND password = $2",
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Sai email hoac mat khau",
      });
    }

    const user = result.rows[0];

    await db.query(
      "INSERT INTO login_logs (user_id, login_time) VALUES ($1, NOW())",
      [user.id]
    );

    return res.json({
      success: true,
      message: "Dang nhap thanh cong",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("Loi login:", err);
    return res.status(500).json({
      success: false,
      message: "Loi server",
    });
  }
};

exports.register = async (req, res) => {
  try {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap day du thong tin",
      });
    }

    const check = await db.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (check.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email da ton tai",
      });
    }

    const result = await db.query(
      "INSERT INTO users (full_name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id",
      [full_name, email, password, "student"]
    );

    return res.status(201).json({
      success: true,
      message: "Dang ky thanh cong",
      user: {
        id: result.rows[0].id,
        full_name,
        email,
        role: "student",
      },
    });

  } catch (err) {
    console.error("Loi register:", err);
    return res.status(500).json({
      success: false,
      message: "Khong the dang ky",
    });
  }
};