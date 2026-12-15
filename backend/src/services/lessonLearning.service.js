const db = require("../config/db");

function splitLegacyContent(content) {
  const lines = String(content || "").split(/\r?\n/);
  const sections = [];
  let title = "Nội dung bài học";
  let currentLines = [];
  let foundHeading = false;

  const saveSection = () => {
    const sectionContent = currentLines.join("\n").trim();
    if (sectionContent) {
      sections.push({ title, content: sectionContent });
    }
    currentLines = [];
  };

  for (const line of lines) {
    const heading = line.trim().match(/^(Nội dung chính|Mục tiêu)\s*:\s*$/i);
    if (heading) {
      foundHeading = true;
      saveSection();
      title = heading[1];
      continue;
    }
    currentLines.push(line);
  }

  saveSection();

  if (!foundHeading && sections.length) {
    sections[0].title = "Nội dung bài học";
  }

  return sections;
}

async function ensureLessonLearningSchema() {
  const client = await db.connect();

  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS lesson_sections (
        id SERIAL PRIMARY KEY,
        lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        section_order INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        section_type VARCHAR(20) NOT NULL DEFAULT 'text',
        content TEXT NOT NULL DEFAULT '',
        media_url TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT lesson_sections_type_check
          CHECK (section_type IN ('text', 'video', 'code', 'callout')),
        CONSTRAINT lesson_sections_order_unique UNIQUE (lesson_id, section_order)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS lesson_prerequisites (
        lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        prerequisite_lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT lesson_prerequisites_pk PRIMARY KEY (lesson_id, prerequisite_lesson_id),
        CONSTRAINT lesson_prerequisites_not_self CHECK (lesson_id <> prerequisite_lesson_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id INT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
        completed_at TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT lesson_progress_status_check
          CHECK (status IN ('in_progress', 'completed')),
        CONSTRAINT lesson_progress_user_lesson_unique UNIQUE (user_id, lesson_id)
      )
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_lesson_sections_lesson_order
        ON lesson_sections(lesson_id, section_order)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_lesson_prerequisites_prerequisite
        ON lesson_prerequisites(prerequisite_lesson_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_status
        ON lesson_progress(user_id, status)
    `);

    await client.query(`
      INSERT INTO lesson_prerequisites (lesson_id, prerequisite_lesson_id)
      SELECT id, previous_lesson_id
      FROM (
        SELECT
          id,
          LAG(id) OVER (PARTITION BY course_id ORDER BY lesson_order) AS previous_lesson_id
        FROM lessons
      ) ordered_lessons
      WHERE previous_lesson_id IS NOT NULL
      ON CONFLICT (lesson_id, prerequisite_lesson_id) DO NOTHING
    `);

    const lessons = await client.query(`
      SELECT l.id, l.content
      FROM lessons l
      WHERE BTRIM(COALESCE(l.content, '')) <> ''
        AND NOT EXISTS (
          SELECT 1 FROM lesson_sections s WHERE s.lesson_id = l.id
        )
    `);

    for (const lesson of lessons.rows) {
      const sections = splitLegacyContent(lesson.content);
      for (let index = 0; index < sections.length; index += 1) {
        await client.query(
          `
          INSERT INTO lesson_sections (lesson_id, section_order, title, section_type, content)
          VALUES ($1, $2, $3, 'text', $4)
          ON CONFLICT (lesson_id, section_order) DO NOTHING
          `,
          [lesson.id, index + 1, sections[index].title, sections[index].content]
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { ensureLessonLearningSchema };
