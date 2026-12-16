import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/public/PublicHeader";
import CodePracticePanel from "../components/CodePracticePanel";
import LearningActivityGuide from "../components/student/LearningActivityGuide";
import { apiUrl } from "../api";

export default function CourseDetail() {
  const { id: courseSlug } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeLessonDetails, setActiveLessonDetails] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [pageError, setPageError] = useState("");
  const [lessonError, setLessonError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCourse() {
      setLoadingCourse(true);
      setPageError("");
      setCourse(null);
      setLessons([]);
      setActiveLessonId(null);
      setActiveLessonDetails(null);

      try {
        const coursesResponse = await fetch(apiUrl("courses"));
        const coursesData = await coursesResponse.json();

        if (!coursesResponse.ok || !coursesData.success) {
          throw new Error(coursesData.message || "Không thể tải khóa học.");
        }

        const currentCourse = coursesData.courses.find(
          (item) =>
            item.slug === courseSlug || String(item.id) === courseSlug
        );

        if (!currentCourse) {
          throw new Error("Không tìm thấy khóa học trong PostgreSQL.");
        }

        const lessonsResponse = await fetch(
          apiUrl(`lessons/course/${currentCourse.id}`)
        );
        const lessonsData = await lessonsResponse.json();

        if (!lessonsResponse.ok || !lessonsData.success) {
          throw new Error(lessonsData.message || "Không thể tải bài học.");
        }

        if (active) {
          setCourse(currentCourse);
          setLessons(lessonsData.lessons);
          setActiveLessonId(lessonsData.lessons[0]?.id || null);
        }
      } catch (requestError) {
        console.error("Lỗi tải trang khóa học:", requestError);
        if (active) setPageError(requestError.message);
      } finally {
        if (active) setLoadingCourse(false);
      }
    }

    loadCourse();
    return () => {
      active = false;
    };
  }, [courseSlug]);

  useEffect(() => {
    if (!activeLessonId) {
      setActiveLessonDetails(null);
      return undefined;
    }

    let active = true;

    async function loadLessonDetails() {
      setLoadingLesson(true);
      setLessonError("");

      try {
        const response = await fetch(
          apiUrl(`lessons/${activeLessonId}`)
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Không thể tải nội dung bài học.");
        }

        if (active) setActiveLessonDetails(data.lesson);
      } catch (requestError) {
        console.error("Lỗi tải nội dung bài học:", requestError);
        if (active) setLessonError(requestError.message);
      } finally {
        if (active) setLoadingLesson(false);
      }
    }

    loadLessonDetails();
    return () => {
      active = false;
    };
  }, [activeLessonId]);

  const activeLesson = lessons.find((lesson) => lesson.id === activeLessonId);
  const previewVideo = course?.preview_video || "";
  const sections = activeLessonDetails?.sections || [];
  const objectiveSection = sections.find((section) =>
    section.title?.toLowerCase().includes("mục tiêu")
  );
  const lessonSections = sections.filter(
    (section) => section.id !== objectiveSection?.id
  );
  const objectiveText = objectiveSection?.content
    ?.replace(/^\s*Mục tiêu\s*:\s*/i, "")
    .trim();
  const practiceCases = activeLessonDetails?.practice?.test_cases || [];
  const activityTask = practiceCases
    .map((testCase) => testCase.input_text)
    .filter(Boolean)
    .join("\n");
  const signedIn = Boolean(
    JSON.parse(localStorage.getItem("user") || "null")?.id
  );

  return (
    <>
      <Header />

      {loadingCourse ? (
        <section className="min-h-screen bg-[#020617] px-6 py-24 text-white">
          <p className="mx-auto max-w-6xl text-slate-300">
            Đang tải khóa học từ PostgreSQL...
          </p>
        </section>
      ) : pageError ? (
        <section className="min-h-screen bg-[#020617] px-6 py-24 text-white">
          <div className="mx-auto max-w-6xl rounded-2xl border border-red-400/20 bg-red-400/10 p-6 text-red-300">
            {pageError}
          </div>
        </section>
      ) : course ? (
        <>
          <section className="relative overflow-hidden py-24 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#020617]" />
            <div className="absolute left-1/3 top-0 h-[450px] w-[450px] bg-blue-500/10 blur-3xl" />
            <div className="absolute bottom-0 right-1/3 h-[450px] w-[450px] bg-amber-500/10 blur-3xl" />

            <div className="relative z-10 mx-auto grid max-w-6xl items-start gap-12 px-6 lg:grid-cols-2">
              <div>
                <h1 className="text-4xl font-bold">{course.title}</h1>
                <p className="mt-6 leading-7 text-gray-400">
                  {course.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <div className="text-amber-400">⭐ {course.rating}</div>
                  <div className="text-gray-400">
                    {course.students_count} học viên
                  </div>
                  <div className="text-gray-400">
                    {lessons.length || course.lessons_count} bài học
                  </div>
                  <div className="text-gray-400">{course.duration}</div>
                </div>

                <div className="mt-10 flex flex-wrap gap-4">
                  <Link
                    to={`/student/learn/${course.id}`}
                    className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 font-semibold transition hover:scale-[1.03]"
                  >
                    Bắt đầu học
                  </Link>
                </div>
              </div>

              <div className="relative rounded-2xl bg-gradient-to-r from-blue-500 via-amber-400 to-blue-500 p-[1px]">
                <div className="overflow-hidden rounded-2xl bg-[#020617] shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
                  <div className="h-[320px] bg-white/5">
                    {previewVideo ? (
                      <video controls className="h-full w-full object-cover">
                        <source src={previewVideo} type="video/mp4" />
                      </video>
                    ) : course.image ? (
                      <img
                        src={course.image}
                        alt={course.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        Chưa có video giới thiệu
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <p className="text-sm text-gray-400">Giá khóa học</p>
                    <h3 className="mt-2 text-4xl font-bold text-white">
                      ${course.price}
                    </h3>
                    <p className="mt-4 text-sm text-gray-400">{course.level}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden pb-24 text-white">
            <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#0f172a] to-[#020617]" />

            <div className="relative z-10 mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                  <h2 className="text-2xl font-bold text-white">
                    Lộ trình khóa học
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Các bài được sắp xếp theo thứ tự học.
                  </p>

                  <div className="mt-5 space-y-3">
                    {lessons.map((lesson) => (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          activeLessonId === lesson.id
                            ? "border-blue-400 bg-blue-500/10"
                            : "border-white/10 bg-white/5 hover:border-amber-400/40 hover:bg-white/10"
                        }`}
                      >
                        <p className="font-semibold text-white">
                          Bài {lesson.lesson_order}: {lesson.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                          {lesson.duration}
                        </p>
                        {lesson.prerequisites?.length > 0 && (
                          <p className="mt-2 text-xs text-amber-300">
                            Học sau: {lesson.prerequisites
                              .map((item) => item.title)
                              .join(", ")}
                          </p>
                        )}
                      </button>
                    ))}
                    {lessons.length === 0 && (
                      <p className="text-sm text-slate-400">
                        Khóa học chưa có bài học.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                  <h2 className="text-2xl font-bold text-white">
                    {activeLesson?.title || "Nội dung bài học"}
                  </h2>

                  {loadingLesson ? (
                    <p className="mt-6 text-slate-300">
                      Đang tải chi tiết bài học...
                    </p>
                  ) : lessonError ? (
                    <p className="mt-6 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-red-300">
                      {lessonError}
                    </p>
                  ) : activeLessonDetails ? (
                    <>
                      {activeLessonDetails.video_url && (
                        <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3">
                          <video
                            key={activeLessonDetails.id}
                            controls
                            className="h-[420px] w-full rounded-xl bg-black object-contain"
                            src={activeLessonDetails.video_url}
                          />
                        </div>
                      )}

                      {lessonSections.length > 0 ? (
                        <div className="mt-6 space-y-4">
                          {lessonSections.map((section) => (
                            <section
                              key={section.id}
                              className="rounded-2xl border border-white/10 bg-white/5 p-6"
                            >
                              <h3 className="text-lg font-semibold text-white">
                                {section.title}
                              </h3>
                              {section.section_type === "video" &&
                              section.media_url ? (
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
                        <p className="mt-6 whitespace-pre-line leading-7 text-slate-300">
                          {activeLessonDetails.content ||
                            "Bài học chưa có nội dung."}
                        </p>
                      )}

                      <LearningActivityGuide
                        objective={objectiveText}
                        task={activityTask}
                        hasVideo={Boolean(activeLessonDetails.video_url)}
                        hasPractice={Boolean(activeLessonDetails.practice)}
                        isSignedIn={signedIn}
                      />

                      <div className="mt-6">
                        <CodePracticePanel
                          practice={activeLessonDetails.practice}
                          lessonId={activeLessonDetails.id}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="mt-6 text-slate-400">
                      Chọn một bài học để xem nội dung.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}
