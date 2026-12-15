import Reveal from "../animations/ScrollRevealAnimation";
import { Link } from "react-router-dom";
import courses from "../data/courses";

export default function CoursesSection() {
  const featuredCourses = courses.slice(0, 3);

  return (
    <section className="relative overflow-hidden py-24 text-white">
      {/* base background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#081120] to-[#020617]" />

      {/* glow */}
      <div className="absolute left-0 top-0 h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.22em] text-amber-300">
              Khóa học nổi bật
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Các khóa học được nhiều học viên
              <span className="text-blue-300"> lựa chọn</span>
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-300 md:text-lg">
              Danh sách khóa học nổi bật giúp học viên nhanh chóng lựa chọn lộ
              trình phù hợp với mục tiêu học tập và phát triển nghề nghiệp.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {featuredCourses.map((course) => (
            <Reveal key={course.id}>
              <div className="group relative rounded-[26px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]">
                <div className="overflow-hidden rounded-[26px] border border-white/10 bg-[#020617]/90 backdrop-blur-xl transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_26px_70px_rgba(0,0,0,0.5)]">
                  <div className="relative overflow-hidden">
                    <img
                      src={
                        course.image ||
                        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
                      }
                      alt={course.title}
                      className="h-52 w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/90 via-black/30 to-transparent" />
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-white">
                      {course.title}
                    </h3>

                    <p className="mt-3 text-sm text-slate-400">
                      {course.instructor || "Giảng viên cập nhật"}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-amber-300">⭐ {course.rating}</span>
                      <span className="text-sm text-slate-400">
                        {course.students} học viên
                      </span>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <span className="text-2xl font-bold text-white">
                        ${course.price}
                      </span>

                      <Link
                        to={`/courses/${course.slug}`}
                        className="inline-flex items-center rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 font-medium text-white transition duration-300 hover:scale-[1.04] hover:shadow-[0_18px_35px_rgba(37,99,235,0.35)]"
                      >
                        Xem khóa học
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}