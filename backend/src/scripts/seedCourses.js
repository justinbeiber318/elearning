require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const db = require("../config/db");
const courses = require("../data/coursesData");

function detectLanguageFromCourse(course) {
  const slug = (course.slug || "").toLowerCase();

  if (slug.includes("python")) return "python";
  if (slug.includes("java")) return "java";
  if (slug.includes("cpp")) return "cpp";
  if (slug.includes("html")) return "html";
  if (slug.includes("javascript")) return "javascript";

  return "text";
}

async function seedCourses() {
  try {
    console.log("Bat dau seed du lieu...");

    for (const course of courses) {
      const courseResult = await db.query(
        `
        INSERT INTO courses
        (
          course_code,
          title,
          slug,
          category,
          price,
          students_count,
          lessons_count,
          duration,
          level,
          rating,
          description,
          image,
          preview_video
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (course_code) DO UPDATE SET
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          price = EXCLUDED.price,
          students_count = EXCLUDED.students_count,
          lessons_count = EXCLUDED.lessons_count,
          duration = EXCLUDED.duration,
          level = EXCLUDED.level,
          rating = EXCLUDED.rating,
          description = EXCLUDED.description,
          image = EXCLUDED.image,
          preview_video = EXCLUDED.preview_video
        RETURNING id
        `,
        [
          course.id,
          course.title,
          course.slug,
          course.category || "",
          course.price || 0,
          course.students || 0,
          course.lessons || 0,
          course.duration || "",
          course.level || "",
          course.rating || 0,
          course.description || "",
          course.image || "",
          course.previewVideo || "",
        ]
      );

      const courseId = courseResult.rows[0].id;

      if (Array.isArray(course.curriculum)) {
        for (let i = 0; i < course.curriculum.length; i++) {
          const lesson = course.curriculum[i];

          const lessonResult = await db.query(
            `
            INSERT INTO lessons
            (
              lesson_code,
              course_id,
              title,
              duration,
              video_url,
              content,
              lesson_order,
              has_practice
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (lesson_code) DO UPDATE SET
              course_id = EXCLUDED.course_id,
              title = EXCLUDED.title,
              duration = EXCLUDED.duration,
              video_url = EXCLUDED.video_url,
              content = EXCLUDED.content,
              lesson_order = EXCLUDED.lesson_order,
              has_practice = EXCLUDED.has_practice
            RETURNING id
            `,
            [
              lesson.id,
              courseId,
              lesson.title,
              lesson.duration || "",
              lesson.videoUrl || "",
              lesson.content || "",
              i + 1,
              Boolean(lesson.practice),
            ]
          );

          const lessonId = lessonResult.rows[0].id;

          if (lesson.practice) {
            const practiceResult = await db.query(
              `
              INSERT INTO lesson_practices
              (
                lesson_id,
                language,
                starter_code,
                expected_keyword
              )
              VALUES ($1, $2, $3, $4)
              ON CONFLICT (lesson_id) DO UPDATE SET
                language = EXCLUDED.language,
                starter_code = EXCLUDED.starter_code,
                expected_keyword = EXCLUDED.expected_keyword
              RETURNING id
              `,
              [
                lessonId,
                detectLanguageFromCourse(course),
                lesson.practice.starterCode || "",
                lesson.practice.expectedKeyword || "",
              ]
            );

            const practiceId = practiceResult.rows[0].id;

            await db.query(
              `DELETE FROM practice_test_cases WHERE practice_id = $1`,
              [practiceId]
            );

            if (Array.isArray(lesson.practice.testCases)) {
              for (const testCase of lesson.practice.testCases) {
                await db.query(
                  `
                  INSERT INTO practice_test_cases
                  (
                    practice_id,
                    input_text,
                    expected_text
                  )
                  VALUES ($1, $2, $3)
                  `,
                  [
                    practiceId,
                    testCase.input || "",
                    testCase.expected || "",
                  ]
                );
              }
            }
          }
        }
      }
    }

    console.log("Seed du lieu thanh cong");
    process.exit(0);
  } catch (error) {
    console.error("Loi seed du lieu:", error);
    process.exit(1);
  }
}

seedCourses();