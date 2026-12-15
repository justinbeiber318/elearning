import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Code2, Database, Globe, Layout, MonitorPlay } from "lucide-react";
import Reveal from "../animations/ScrollRevealAnimation";

const programs = [
  {
    id: "python-for-data-science",
    icon: Database,
    title: "Python for Data Science",
    desc: "Lộ trình dành cho người muốn học Python bài bản, đi từ nền tảng lập trình đến phân tích dữ liệu, trực quan hóa và ứng dụng vào machine learning.",
    courses: 7,
    level: "Beginner to Advanced",
  },
  {
    id: "java-core-programming",
    icon: Code2,
    title: "Java Core Programming",
    desc: "Chương trình giúp học viên nắm chắc Java core, tư duy lập trình hướng đối tượng, cấu trúc dự án và kiến thức nền tảng để phát triển backend.",
    courses: 8,
    level: "Foundation Track",
  },
  {
    id: "cpp-programming-fundamentals",
    icon: MonitorPlay,
    title: "C++ Programming",
    desc: "Phù hợp cho người học muốn xây nền tảng giải thuật, cấu trúc dữ liệu, lập trình tối ưu hiệu năng và phát triển tư duy logic chuyên sâu.",
    courses: 8,
    level: "Core Engineering",
  },
  {
    id: "javascript-fundamentals",
    icon: Globe,
    title: "JavaScript Core",
    desc: "Lộ trình JavaScript từ cơ bản đến nâng cao, bao gồm ES6+, DOM, async/await và cách xây dựng tư duy cho phát triển web hiện đại.",
    courses: 8,
    level: "Frontend Ready",
  },
  {
    id: "html-css-fundamentals",
    icon: Layout,
    title: "HTML & CSS",
    desc: "Trang bị kiến thức nền về cấu trúc web, responsive layout, component UI và khả năng chuyển thiết kế thành giao diện thực tế.",
    courses: 7,
    level: "UI Foundation",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function ProgramsSection() {
  return (
    <section id="chuong-trinh" className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#081120] to-[#020617]" />
      <div className="absolute left-1/4 top-0 h-[420px] w-[420px] rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.22em] text-amber-300">
              Chương trình đào tạo
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Lộ trình học được thiết kế theo
              <span className="text-blue-300"> mục tiêu nghề nghiệp rõ ràng</span>
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-300 md:text-lg">
              Mỗi chương trình là một hành trình học tập hoàn chỉnh, kết hợp
              giữa nền tảng lý thuyết, kỹ năng thực hành và định hướng ứng dụng
              để học viên có thể học chắc, học đúng và học để làm được việc.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {programs.map((program) => {
              const Icon = program.icon;

              return (
                <motion.div
                  key={program.id}
                  variants={item}
                  whileHover={{ y: -8, scale: 1.01 }}
                  className="group relative"
                >
                  <div className="relative rounded-[26px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]">
                    <div className="relative flex h-full flex-col rounded-[26px] border border-white/10 bg-[#020617]/90 p-6 backdrop-blur-xl transition-all duration-500 group-hover:shadow-[0_26px_70px_rgba(0,0,0,0.5)]">
                      <div className="mb-5 flex items-start justify-between gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/20 text-amber-300">
                          <Icon size={24} />
                        </div>

                        <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                          {program.level}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold text-white">
                        {program.title}
                      </h3>

                      <p className="mt-4 flex-1 text-sm leading-7 text-slate-400">
                        {program.desc}
                      </p>

                      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                        <div>
                          <p className="text-sm text-slate-500">Quy mô nội dung</p>
                          <p className="mt-1 font-semibold text-white">
                            {program.courses} khóa học thành phần
                          </p>
                        </div>

                        <Link
                          to={`/courses/${program.id}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:border-amber-400/30 hover:bg-amber-400/10"
                        >
                          Xem chi tiết
                          <ArrowRight size={16} />
                        </Link>
                      </div>

                      <div className="pointer-events-none absolute inset-0 rounded-[26px] opacity-0 transition duration-500 group-hover:opacity-100">
                        <div className="absolute inset-0 rounded-[26px] bg-gradient-to-br from-blue-500/8 via-transparent to-amber-500/8" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </Reveal>

        <div className="mt-12 flex justify-center">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:border-amber-400/30 hover:bg-amber-400/10"
          >
            Xem tất cả khóa học
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}