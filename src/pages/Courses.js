import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Star,
  Users,
  BookOpen,
  Clock3,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import PublicLayout from "../layouts/PublicLayout";
import courses from "../data/courses";

const categories = ["Tất cả", "Development", "Marketing", "Data", "Design"];

export default function Courses() {
  const [keyword, setKeyword] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  const stats = useMemo(() => {
    const totalCourses = courses.length;
    const totalStudents = courses.reduce(
      (sum, course) => sum + (Number(course.students) || 0),
      0
    );
    const avgRating =
      courses.length > 0
        ? (
            courses.reduce(
              (sum, course) => sum + (Number(course.rating) || 0),
              0
            ) / courses.length
          ).toFixed(1)
        : "0.0";

    return {
      totalCourses,
      totalStudents,
      avgRating,
    };
  }, []);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchCategory =
        activeCategory === "Tất cả" || course.category === activeCategory;

      const searchTarget = `
        ${course.title || ""}
        ${course.description || ""}
        ${course.category || ""}
        ${course.level || ""}
        ${course.instructor || ""}
      `.toLowerCase();

      const matchKeyword = searchTarget.includes(keyword.toLowerCase());

      return matchCategory && matchKeyword;
    });
  }, [keyword, activeCategory]);

  return (
    <PublicLayout>
      <section className="relative overflow-hidden py-16 md:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#0f172a] to-[#020617]" />
        <div className="absolute left-[-80px] top-10 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute right-[-80px] top-40 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-300">
              Dashboard khóa học
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Khám phá toàn bộ khóa học
            </h1>

            <p className="mt-4 text-base leading-7 text-slate-300 md:text-lg">
              Giao diện dạng dashboard để liệt kê tất cả môn học, giữ cùng ngôn
              ngữ thiết kế với landing page nhưng có ảnh nổi bật và cảm giác
              premium hơn.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-sm text-slate-400">Tổng khóa học</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {stats.totalCourses}
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-sm text-slate-400">Tổng học viên</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {stats.totalStudents.toLocaleString("vi-VN")}
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <p className="text-sm text-slate-400">Đánh giá trung bình</p>
              <p className="mt-2 text-3xl font-bold text-white">
                {stats.avgRating}
                <span className="ml-2 text-amber-400">★</span>
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl md:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Tìm khóa học, lĩnh vực, trình độ..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-[#020617]/70 py-3 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400/50"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#020617]/60 px-4 py-3 text-slate-300">
                  <SlidersHorizontal size={16} />
                  <span className="text-sm">Bộ lọc danh mục</span>
                </div>

                {categories.map((category) => {
                  const isActive = activeCategory === category;

                  return (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                        isActive
                          ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                          : "border border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Danh sách môn học</h2>
              <p className="mt-1 text-slate-400">
                Hiển thị {filteredCourses.length} khóa học phù hợp
              </p>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-12 text-center backdrop-blur-xl">
              <h3 className="text-xl font-semibold text-white">
                Không tìm thấy khóa học phù hợp
              </h3>
              <p className="mt-3 text-slate-400">
                Thử đổi từ khóa tìm kiếm hoặc chọn danh mục khác.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course, index) => (
                <motion.article
                  key={course.slug || course.id || index}
                  whileHover={{ y: -8, scale: 1.01 }}
                  transition={{ duration: 0.22 }}
                  className="group relative rounded-[28px] bg-gradient-to-r from-blue-500/50 via-amber-400/35 to-cyan-400/40 p-[1px]"
                >
                  <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#020617]/95 backdrop-blur-xl">
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={
                          course.image ||
                          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
                        }
                        alt={course.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/30 to-transparent" />

                      <div className="absolute left-4 top-4 flex flex-wrap gap-2">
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
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="line-clamp-2 text-xl font-bold text-white">
                          {course.title}
                        </h3>

                        <div className="shrink-0 rounded-2xl bg-white/5 px-3 py-2 text-right">
                          <p className="text-xs text-slate-400">Học phí</p>
                          <p className="text-lg font-bold text-white">
                            ${course.price}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                        {course.description}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-300">
                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                          <Star size={16} className="fill-amber-300 text-amber-300" />
                          <span>{course.rating || "4.8"}</span>
                        </div>

                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                          <Users size={16} className="text-blue-300" />
                          <span>
                            {(course.students || 0).toLocaleString("vi-VN")}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                          <BookOpen size={16} className="text-cyan-300" />
                          <span>{course.lessons || 0} bài</span>
                        </div>

                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                          <Clock3 size={16} className="text-amber-300" />
                          <span>{course.duration || "Đang cập nhật"}</span>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                            Giảng viên
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-200">
                            {course.instructor || "Giảng viên cập nhật"}
                          </p>
                        </div>

                        <Link
                          to={`/courses/${course.slug}`}
                          className="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-blue-500/25"
                        >
                          Xem chi tiết
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}