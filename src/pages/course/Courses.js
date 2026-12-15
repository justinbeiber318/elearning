import PublicLayout from "../layouts/PublicLayout";
import CoursesGridSection from "../sections/CoursesGridSection";
import Reveal from "../components/Reveal";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Courses() {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden pt-28 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#020617]" />
        <div className="absolute -left-10 top-10 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <div>
                <span className="inline-flex rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-300">
                  Khóa học nổi bật
                </span>

                <h1 className="mt-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
                  Khám phá khóa học
                  <span className="bg-gradient-to-r from-blue-400 to-amber-300 bg-clip-text text-transparent">
                    {" "}
                    phù hợp với bạn
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                  Học qua các chương trình được thiết kế thực chiến, bám sát nhu
                  cầu doanh nghiệp và giúp bạn xây dựng kỹ năng thật để đi làm.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/login"
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                  >
                    Bắt đầu ngay
                  </Link>

                  <a
                    href="#courses-grid"
                    className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-all duration-300 hover:border-blue-400/40 hover:bg-blue-500/10"
                  >
                    Xem danh sách khóa học
                  </a>
                </div>

                <div className="mt-10 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    { value: "20+", label: "Khóa học chuyên sâu" },
                    { value: "5k+", label: "Học viên tham gia" },
                    { value: "90%", label: "Nội dung thực hành" },
                  ].map((item) => (
                    <motion.div
                      key={item.label}
                      whileHover={{ y: -4 }}
                      className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md"
                    >
                      <h3 className="text-2xl font-bold text-white">
                        {item.value}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">{item.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div className="relative">
                <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-r from-blue-500/20 via-amber-400/20 to-blue-500/20 blur-2xl" />
                <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-3 backdrop-blur-xl">
                  <img
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
                    alt="Courses hero"
                    className="h-[420px] w-full rounded-[24px] object-cover"
                  />

                  <div className="absolute inset-x-8 bottom-8 rounded-2xl border border-white/10 bg-[#020617]/80 p-5 backdrop-blur-md">
                    <p className="text-sm text-blue-300">Lộ trình học tập</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">
                      Học từ cơ bản đến nâng cao với video, bài tập và dự án thực
                      tế
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Từng khóa học được thiết kế để bạn dễ theo dõi, dễ thực
                      hành và dễ ứng dụng ngay.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div id="courses-grid">
        <CoursesGridSection />
      </div>

      <section className="relative overflow-hidden pb-24 pt-4 text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#0f172a] to-[#020617]" />
        <div className="relative z-10 mx-auto max-w-5xl px-6">
          <Reveal>
            <div className="rounded-[32px] border border-white/10 bg-gradient-to-r from-blue-600/15 via-white/5 to-amber-500/10 p-8 text-center backdrop-blur-xl md:p-12">
              <h2 className="text-3xl font-bold md:text-4xl">
                Chưa biết nên bắt đầu từ đâu?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-slate-300">
                Hãy bắt đầu với những khóa học nền tảng và đi theo lộ trình phù
                hợp với mục tiêu nghề nghiệp của bạn.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/login"
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/30"
                >
                  Đăng ký học ngay
                </Link>

                <Link
                  to="/"
                  className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-all duration-300 hover:border-amber-400/40 hover:bg-white/10"
                >
                  Quay về trang chủ
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}