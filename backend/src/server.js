require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const courseRoutes = require("./routes/course.routes");
const userRoutes = require("./routes/user.routes");
const practiceRoutes = require("./routes/practice.routes");
const lessonRoutes = require("./routes/lesson.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const assignmentRoutes = require("./routes/assignment.routes");
const quizRoutes = require("./routes/quiz.routes");
const notificationRoutes = require("./routes/notification.routes");
const calendarRoutes = require("./routes/calendar.routes");
const forumRoutes = require("./routes/forum.routes");
const { ensurePredictionTable } = require("./services/riskPrediction.service");
const { ensureLessonLearningSchema } = require("./services/lessonLearning.service");

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const isVercelOrigin = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin || "");
      if (!origin || allowedOrigins.includes(origin) || isVercelOrigin) {
        return callback(null, true);
      }

      return callback(null, false);
    },
  })
);
app.use(express.json());
app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../uploads"), {
    setHeaders(response) {
      response.setHeader("Content-Disposition", "attachment");
      response.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

app.get("/", (req, res) => {
  res.send("Backend Node.js dang chay");
});

app.get("/api/health", async (req, res) => {
  try {
    const results = await db.query("SELECT 1");

    return res.json({
      success: true,
      message: "Server va database dang hoat dong",
      data: results.rows,
    });
  } catch (err) {
    console.error("Loi database /api/health:", err.message);

    return res.status(500).json({
      success: false,
      message: "Database loi",
      error: err.message,
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/users", userRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/forum", forumRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await db.query("SELECT 1");
    await ensureLessonLearningSchema();

    console.log("Ket noi PostgreSQL thanh cong!");

    ensurePredictionTable().catch((tableErr) => {
      console.error(
        "Khong the khoi tao bang student_predictions:",
        tableErr.message
      );
    });

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Loi ket noi PostgreSQL:", err.message);
    process.exit(1);
  }
}
startServer();