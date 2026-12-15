import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import LessonList from "../../components/common/display/LessonList";
import CodePracticePanel from "../../components/CodePracticePanel";
import { apiUrl } from "../../api";

export default function LessonPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userId = user?.id;
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingProgress, setSavingProgress] = useState(false);

  const loadCourseLessons = useCallback(
    async (courseId) => {
      const query = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
      const response = await fetch(
        apiUrl(`lessons/course/${courseId}${query}`)
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải lộ trình bài học.");
      }

      return data.lessons;
    },
    [userId]
  );

  useEffect(() => {
    let active = true;

    async function loadLesson() {
      setLoading(true);
      setError("");

      try {
        const query = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
        const response = await fetch(
          apiUrl(`lessons/${lessonId}${query}`)
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Không thể tải bài học.");
        }

        if (active) setLesson(data.lesson);
      } catch (requestError) {
        console.error("Lỗi tải bài học:", requestError);
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLesson();
    return () => {
      active = false;
    };
  }, [lessonId, userId]);

  const completeLesson = async () => {
    if (!lesson || !userId) return;

    setSavingProgress(true);
    setError("");

    try {
      const response = await fetch(
        apiUrl(`lessons/${lesson.id}/complete`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: userId }),
        }
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể cập nhật tiến độ.");
      }

      const courseLessons = await loadCourseLessons(lesson.course_id);
      setLesson((current) => ({
        ...current,
        completed: true,
        course_lessons: courseLessons,
      }));
    } catch (requestError) {
      console.error("Lỗi cập nhật tiến độ bài học:", requestError);
      setError(requestError.message);
    } finally {
      setSavingProgress(false);
    }
  };

  const sections =
    lesson?.sections?.length > 0
      ? lesson.sections
      : lesson?.content
      ? [{ id: "legacy-content", title: "Nội dung bài học", content: lesson.content }]
      : [];

  return (
    <DashboardLayout>
      {loading ? (
        <p className="text-slate-300">Đang tải bài học...</p>
      ) : error && !lesson ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-5 text-red-300">
          {error}
        </div>
      ) : lesson ? (
        <div className="grid gap-8 xl:grid-cols-12">
          <aside className="xl:col-span-4">
            <button
              type="button"
              onClick={() => navigate(`/student/learn/${lesson.course_id}`)}
              className="mb-4 text-sm text-slate-400 transition hover:text-amber-400"
            >
              ← Quay lại lộ trình
            </button>
            <LessonList
              lessons={lesson.course_lessons || []}
              current={lesson.id}
              onSelect={(selectedLesson) =>
                navigate(`/student/lesson/${selectedLesson.id}`)
              }
            />
          </aside>

          <main className="min-w-0 space-y-6 xl:col-span-8">
            <header>
              <p className="text-sm text-amber-400">
                {lesson.course_title} · Bài {lesson.lesson_order}
              </p>
              <h1 className="mt-2 text-3xl font-bold text-white">
                {lesson.title}
              </h1>
              {lesson.duration && (
                <p className="mt-2 text-sm text-slate-400">
                  Thời lượng: {lesson.duration}
                </p>
              )}
            </header>

            <section className="grid gap-4 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/10 to-white/5 p-6 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-amber-300">Mục tiêu hoạt động</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  Sau bài học, người học có thể giải thích kiến thức trọng tâm và vận dụng vào bài thực hành.
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-sky-300">Nhiệm vụ</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  Đọc học liệu, xem video, chạy thử code và hoàn thành bài thực hành.
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-300">Sản phẩm đánh giá</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  Đoạn code đã chạy, kết quả test case và trạng thái hoàn thành bài học.
                </p>
              </div>
            </section>

            {lesson.video_url && (
              <video
                key={lesson.id}
                controls
                className="max-h-[520px] w-full rounded-2xl bg-black"
                src={lesson.video_url}
              >
                Trình duyệt không hỗ trợ phát video.
              </video>
            )}

            {sections.length > 0 ? (
              <div className="space-y-4">
                {sections.map((section) => (
                  <section
                    key={section.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-6"
                  >
                    <h2 className="text-xl font-semibold text-white">
                      {section.title}
                    </h2>
                    {section.section_type === "video" && section.media_url ? (
                      <video
                        controls
                        className="mt-4 max-h-[420px] w-full rounded-xl bg-black"
                        src={section.media_url}
                      />
                    ) : section.section_type === "code" ? (
                      <pre className="mt-4 overflow-x-auto rounded-xl bg-black/40 p-4 text-sm text-slate-200">
                        <code>{section.content}</code>
                      </pre>
                    ) : (
                      <div
                        className={`mt-4 whitespace-pre-line leading-7 ${
                          section.section_type === "callout"
                            ? "rounded-xl border-l-4 border-amber-400 bg-amber-400/10 p-4 text-amber-100"
                            : "text-slate-300"
                        }`}
                      >
                        {section.content}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-slate-400">
                Bài học chưa có nội dung chi tiết.
              </p>
            )}

            <CodePracticePanel practice={lesson.practice} lessonId={lesson.id} />

            {error && (
              <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-red-300">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-slate-300">
                {lesson.completed
                  ? "Bạn đã hoàn thành bài học này."
                  : "Đánh dấu hoàn thành để mở bài tiếp theo."}
              </p>
              <button
                type="button"
                onClick={completeLesson}
                disabled={lesson.completed || savingProgress || !userId}
                className="rounded-lg bg-amber-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingProgress
                  ? "Đang lưu..."
                  : lesson.completed
                  ? "Đã hoàn thành"
                  : "Đánh dấu hoàn thành"}
              </button>
            </div>

            {lesson.next_lesson_id && (
              <button
                type="button"
                disabled={
                  lesson.course_lessons?.find(
                    (item) => item.id === lesson.next_lesson_id
                  )?.is_locked
                }
                onClick={() =>
                  navigate(`/student/lesson/${lesson.next_lesson_id}`)
                }
                className="w-full rounded-xl border border-white/10 p-4 text-right text-slate-200 transition hover:border-amber-400/60 disabled:cursor-not-allowed disabled:text-slate-500"
              >
                Bài tiếp theo →
              </button>
            )}
          </main>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
