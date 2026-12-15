require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const db = require("../config/db");
const courses = require("../data/coursesData");

function query(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, values, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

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
      const courseResult = await query(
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
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title = VALUES(title),
          category = VALUES(category),
          price = VALUES(price),
          students_count = VALUES(students_count),
          lessons_count = VALUES(lessons_count),
          duration = VALUES(duration),
          level = VALUES(level),
          rating = VALUES(rating),
          description = VALUES(description),
          image = VALUES(image),
          preview_video = VALUES(preview_video)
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

      let courseId;

      const existingCourse = await query(
        `SELECT id FROM courses WHERE course_code = ? LIMIT 1`,
        [course.id]
      );

      if (existingCourse.length > 0) {
        courseId = existingCourse[0].id;
      } else {
        courseId = courseResult.insertId;
      }

      if (Array.isArray(course.curriculum)) {
        for (let i = 0; i < course.curriculum.length; i++) {
          const lesson = course.curriculum[i];

          await query(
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
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
              title = VALUES(title),
              duration = VALUES(duration),
              video_url = VALUES(video_url),
              content = VALUES(content),
              lesson_order = VALUES(lesson_order),
              has_practice = VALUES(has_practice)
            `,
            [
              lesson.id,
              courseId,
              lesson.title,
              lesson.duration || "",
              lesson.videoUrl || "",
              lesson.content || "",
              i + 1,
              lesson.practice ? 1 : 0,
            ]
          );

          const lessonRow = await query(
            `SELECT id FROM lessons WHERE lesson_code = ? LIMIT 1`,
            [lesson.id]
          );

          const lessonId = lessonRow[0].id;

          if (lesson.practice) {
            const practiceResult = await query(
              `
              INSERT INTO lesson_practices
              (
                lesson_id,
                language,
                starter_code,
                expected_keyword
              )
              VALUES (?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE
                language = VALUES(language),
                starter_code = VALUES(starter_code),
                expected_keyword = VALUES(expected_keyword)
              `,
              [
                lessonId,
                detectLanguageFromCourse(course),
                lesson.practice.starterCode || "",
                lesson.practice.expectedKeyword || "",
              ]
            );

            let practiceId;

            const existingPractice = await query(
              `SELECT id FROM lesson_practices WHERE lesson_id = ? LIMIT 1`,
              [lessonId]
            );

            if (existingPractice.length > 0) {
              practiceId = existingPractice[0].id;
            } else {
              practiceId = practiceResult.insertId;
            }

            await query(
              `DELETE FROM practice_test_cases WHERE practice_id = ?`,
              [practiceId]
            );

            if (Array.isArray(lesson.practice.testCases)) {
              for (const testCase of lesson.practice.testCases) {
                await query(
                  `
                  INSERT INTO practice_test_cases
                  (
                    practice_id,
                    input_text,
                    expected_text
                  )
                  VALUES (?, ?, ?)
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