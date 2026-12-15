import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, Users, BookOpen, Clock } from "lucide-react";
import Reveal from "../components/Reveal";
import courses from "../data/courses";

const categories = ["Tất cả", "Development", "Marketing", "Data", "Design"];

export default function CoursesGridSection() {
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  const filteredCourses = useMemo(() => {
    if (activeCategory === "Tất cả") return courses;
    return courses.filter((course) => course.category === activeCategory);
  }, [activeCategory]);

  return (
    <section className="relative overflow-hidden py-20 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#0f172a] to-[#020617]" />
      <div className="absolute left-0 top-20 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-10 text-center">
            <p className="mb-3 inline-block rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-300">
              Danh mục khóa học
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
              Lộ trình học thực chiến cho từng mục tiêu
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-300">
              Chọn khóa học phù hợp với định hướng của bạn, từ lập trình, phân
              tích dữ liệu đến marketing và thiết kế.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
            {categories.map((category) => {
              const active = activeCategory === category;

              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-5 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? "border-blue-400 bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                      : "border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Reveal>

        {filteredCourses.length === 0 ? (
          <Reveal>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-md">
              <h3 className="text-xl font-semibold text-white">
                Chưa có khóa học trong danh mục này
              </h3>
              <p className="mt-2 text-slate-400">
                Hãy chọn danh mục khác để khám phá thêm khóa học phù hợp.
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course, index) => (
              <Reveal key={course.slug || index}>
                <motion.article
                  whileHover={{ y: -8, scale: 1.01 }}
                  transition={{ duration: 0.25 }}
                  className="group relative rounded-[24px] bg-gradient-to-r from-blue-500/50 via-amber-400/40 to-blue-500/50 p-[1px]"
                >
                  <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#020617]/90 backdrop-blur-xl">
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/30 to-transparent" />

                      <div className="absolute left-4 top-4 flex gap-2">
                        {course.category && (
                          <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300">
                            {course.category}
                          </span>
                        )}
                        {course.level && (
                          <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
                            {course.level}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm text-amber-300">
                          <Star size={16} className="fill-amber-300" />
                          <span>{course.rating || "4.8"}</span>
                        </div>

                        {course.price && (
                          <span className="text-lg font-bold text-white">
                            ${course.price}
                          </span>
                        )}
                      </div>

                      <h3 className="line-clamp-2 text-xl font-bold text-white">
                        {course.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                        {course.description}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-300">
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-blue-300" />
                          <span>{course.students || "1,200"} học viên</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <BookOpen size={16} className="text-blue-300" />
                          <span>{course.lessons || "12"} bài học</span>
                        </div>

                        <div className="col-span-2 flex items-center gap-2">
                          <Clock size={16} className="text-blue-300" />
                          <span>{course.duration || "18 giờ học"}</span>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <span className="text-sm text-slate-500">
                          {course.instructor || "Giảng viên cập nhật"}
                        </span>

                        <Link
                          to={`/courses/${course.slug}`}
                          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/25"
                        >
                          Xem khóa học
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}