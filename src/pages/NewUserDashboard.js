import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import BackgroundGlow from "../animations/BackgroundGlow";

const revealUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const revealLeft = {
  hidden: { opacity: 0, x: -32 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const revealRight = {
  hidden: { opacity: 0, x: 32 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function NewUserDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const whyItems = [
    {
      icon: Rocket,
      title: "Lộ trình học tinh gọn",
      desc: "Khóa học được thiết kế theo từng cấp độ, giúp bạn bắt đầu nhanh và học đúng trọng tâm.",
    },
    {
      icon: BookOpen,
      title: "Bài học thực chiến",
      desc: "Không chỉ học lý thuyết. Bạn sẽ code, làm dự án và luyện kỹ năng ngay trong quá trình học.",
    },
    {
      icon: TrendingUp,
      title: "Theo dõi tiến độ rõ ràng",
      desc: "Biết mình đang ở đâu, cần học gì tiếp theo và cách hoàn thành mục tiêu nhanh hơn.",
    },
    {
      icon: Trophy,
      title: "Chứng chỉ sau hoàn thành",
      desc: "Hoàn thành khóa học để nhận chứng chỉ, xây dựng hồ sơ học tập chuyên nghiệp hơn.",
    },
  ];

  const valueItems = [
    "Nội dung bài bản cho người mới bắt đầu",
    "Giao diện học tập hiện đại, dễ theo dõi",
    "Tăng cơ hội làm portfolio và xin việc",
    "Có nhiều chủ đề hot: Web, React, Python, AI",
    "Tiết kiệm thời gian tự học lan man",
    "Học bất cứ lúc nào trên một nền tảng duy nhất",
  ];

  const beginnerCourses = [
    {
      icon: LayoutDashboard,
      label: "Lựa chọn phổ biến",
      title: "React cho người mới",
    },
    {
      icon: TrendingUp,
      label: "Lộ trình dữ liệu",
      title: "Python for Data Science",
    },
    {
      icon: Briefcase,
      label: "Sáng tạo sản phẩm số",
      title: "UI UX Design Essentials",
    },
  ];

  const featuredCourses = [
    {
      image: "/assets/OIP.jpg",
      alt: "React cho người mới bắt đầu",
      badge: "Bán chạy",
      level: "Beginner",
      price: "399.000đ",
      title: "React cho người mới bắt đầu",
      desc: "Làm quen với React, component, state, props và xây dựng giao diện hiện đại.",
    },
    {
      image: "/assets/istockphoto-1284202542-612x612.jpg",
      alt: "Python for Data Science",
      badge: "Hot",
      level: "Beginner - Intermediate",
      price: "499.000đ",
      title: "Python for Data Science",
      desc: "Học Python, xử lý dữ liệu và xây nền tảng cho AI, Machine Learning.",
    },
    {
      image: "/assets/OIP.jpg",
      alt: "UI UX Design Essentials",
      badge: "Mới",
      level: "Beginner",
      price: "359.000đ",
      title: "UI UX Design Essentials",
      desc: "Nắm tư duy thiết kế sản phẩm số, wireframe, layout và trải nghiệm người dùng.",
    },
    {
      image: "/assets/OIP.jpg",
      alt: "React cho người mới bắt đầu",
      badge: "Bán chạy",
      level: "Beginner",
      price: "399.000đ",
      title: "React cho người mới bắt đầu",
      desc: "Làm quen với React, component, state, props và xây dựng giao diện hiện đại.",
    },
    {
      image: "/assets/istockphoto-1284202542-612x612.jpg",
      alt: "Python for Data Science",
      badge: "Hot",
      level: "Beginner - Intermediate",
      price: "499.000đ",
      title: "Python for Data Science",
      desc: "Học Python, xử lý dữ liệu và xây nền tảng cho AI, Machine Learning.",
    },
    {
      image: "/assets/OIP.jpg",
      alt: "UI UX Design Essentials",
      badge: "Mới",
      level: "Beginner",
      price: "359.000đ",
      title: "UI UX Design Essentials",
      desc: "Nắm tư duy thiết kế sản phẩm số, wireframe, layout và trải nghiệm người dùng.",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#020617] via-[#081327] to-[#111827] text-white">
      <BackgroundGlow />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.14),transparent_26%)]" />

      <div className="relative z-10">
        <section className="w-full px-6 pt-8 pb-14 md:px-8 xl:px-14 2xl:px-20">
          <motion.div
            initial="hidden"
            animate="show"
            variants={revealUp}
            className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-amber-400"
            >
              <ArrowLeft size={16} />
              Quay lại trang chủ
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/courses"
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white/80 backdrop-blur-xl transition duration-300 hover:border-amber-400 hover:bg-white/10 hover:text-white"
              >
                Xem khóa học
              </Link>

              <Link
                to="/student/overview"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(59,130,246,0.35)] transition duration-300 hover:scale-[1.03]"
              >
                Vào khu học tập
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>

          <div className="mt-8">
            <motion.div
              initial="hidden"
              animate="show"
              variants={revealUp}
              className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col items-center justify-center overflow-hidden rounded-[34px] border border-white/10 bg-[#071225]/85 shadow-[0_32px_110px_rgba(0,0,0,0.34)] backdrop-blur-2xl md:min-h-[620px]"
            >
              <div className="relative z-20 flex w-full max-w-4xl flex-col items-center px-5 py-10 text-center md:px-8 md:py-12 xl:px-12">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3.5 py-2 text-xs text-cyan-300">
                  <Sparkles size={14} />
                  Welcome to UniLearn
                </div>

                <h1 className="text-xl font-black leading-tight tracking-tight sm:text-3xl xl:text-4xl">
                  Chào mừng{" "}
                  <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
                    {user?.full_name || "Nguyen Bao An"}
                  </span>
                  <br />
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-white/68 md:text-[0.95rem]">
                  Bạn vừa tạo tài khoản thành công. Đây là thời điểm tốt nhất
                  để bắt đầu với một lộ trình rõ ràng, chọn đúng khóa học và
                  tăng tốc kỹ năng của mình ngay từ hôm nay.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_16px_46px_rgba(59,130,246,0.3)] transition duration-300 hover:scale-[1.03]"
                  >
                    Khám phá khóa học ngay
                    <ArrowRight size={15} />
                  </Link>

                  <Link
                    to="/student/overview"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/90 backdrop-blur-xl transition duration-300 hover:border-amber-400 hover:bg-white/10"
                  >
                    <LayoutDashboard size={15} />
                    Vào dashboard học tập
                  </Link>
                </div>
              </div>

              <motion.div
                className="pointer-events-none absolute inset-0 z-0"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('/assets/hero-student-background.png')",
                    backgroundPosition: "center right",
                  }}
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_76%,rgba(59,130,246,0.22),transparent_28%),radial-gradient(circle_at_82%_14%,rgba(245,158,11,0.16),transparent_26%)]" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#071225]/88 via-[#071225]/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071225]/82 via-transparent to-[#071225]/18" />
              </motion.div>
            </motion.div>

            <div className="mx-auto mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-3">
                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={revealUp}
                  transition={{ delay: 0.08 }}
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left backdrop-blur-2xl shadow-[0_16px_46px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-black text-amber-300">
                      10K+
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-300">
                      <GraduationCap size={16} />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-white/60">Học viên</div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={revealUp}
                  transition={{ delay: 0.16 }}
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left backdrop-blur-2xl shadow-[0_16px_46px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-black text-amber-300">
                      50+
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-300">
                      <BookOpen size={16} />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-white/60">Khóa học</div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  animate="show"
                  variants={revealUp}
                  transition={{ delay: 0.24 }}
                  whileHover={{ y: -5, scale: 1.01 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left backdrop-blur-2xl shadow-[0_16px_46px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-black text-amber-300">
                      95%
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-300">
                      <BadgeCheck size={16} />
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-white/60">Hài lòng</div>
                </motion.div>
              </div>
          </div>
        </section>

        <section className="w-full px-5 py-10 md:px-6 xl:px-10 2xl:px-14">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={revealUp}
            className="mb-8 text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
              Vì sao nên học tại UniLearn
            </p>
            <h2 className="mt-3 text-xl font-black md:text-3xl">
              Một nền tảng học tập sinh ra để giúp bạn tiến bộ
            </h2>
          </motion.div>

          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-[#081327] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-[#081327] to-transparent" />

            <motion.div
              className="flex w-max gap-4"
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                duration: 22,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {[...whyItems, ...whyItems].map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={`${item.title}-${index}`}
                    className="w-[280px] shrink-0 rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-2xl transition duration-300 hover:border-amber-400/30"
                  >
                    <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-2.5 text-cyan-300">
                      <Icon size={20} />
                    </div>
                    <h3 className="mt-4 text-xl font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-white/65">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </section>

        <section className="w-full px-5 py-10 md:px-6 xl:px-10 2xl:px-14">
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={revealLeft}
              className="rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                Giá trị bạn nhận được
              </p>

              <h2 className="mt-3 text-xl font-black md:text-2xl">
                Không chỉ là mua khóa học, mà là đầu tư cho kỹ năng dài hạn
              </h2>

              <div className="mt-6 grid gap-3">
                {valueItems.map((item, index) => (
                  <motion.div
                    key={item}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={revealUp}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ x: 6 }}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0b1220]/70 px-4 py-3"
                  >
                    <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                      <ShieldCheck size={14} />
                    </div>
                    <p className="text-sm text-white/80">{item}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={revealRight}
              className="rounded-[32px] border border-blue-400/20 bg-gradient-to-br from-blue-500/15 via-indigo-500/10 to-amber-400/10 p-6 backdrop-blur-2xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Dành cho người mới
              </p>

              <h3 className="mt-3 text-2xl font-black leading-tight md:text-3xl">
                Bạn chưa biết bắt đầu từ đâu?
              </h3>

              <p className="mt-3 text-sm leading-6 text-white/70 md:text-base">
                Hãy bắt đầu bằng một khóa học nền tảng, sau đó mở rộng dần sang
                dự án, kỹ năng chuyên sâu và các chứng chỉ hoàn thành.
              </p>

              <div className="mt-6 space-y-3">
                {beginnerCourses.map((course) => {
                  const Icon = course.icon;

                  return (
                    <motion.div
                      key={course.title}
                      whileHover={{ x: 6 }}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-2.5 text-cyan-300">
                          <Icon size={18} />
                        </div>
                        <div>
                          <p className="text-xs text-white/60">
                            {course.label}
                          </p>
                          <p className="mt-1 text-sm font-semibold md:text-base">
                            {course.title}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        <section className="w-full px-5 py-10 md:px-6 xl:px-10 2xl:px-14">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            variants={revealUp}
            className="mb-8 text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Khóa học nổi bật
            </p>
            <h2 className="mt-3 text-xl font-black md:text-3xl">
              Chọn khóa học phù hợp nhất để bắt đầu
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-white/65 md:text-base">
              Đây là những khóa học phù hợp nhất cho người mới đăng ký, dễ tiếp
              cận, nhiều ứng dụng và có khả năng tạo động lực học rất tốt.
            </p>
          </motion.div>

          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-[#081327] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-[#081327] to-transparent" />

            <motion.div
              className="flex w-max gap-4"
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                duration: 28,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {featuredCourses.map((course, index) => (
                <div
                  key={`${course.title}-${index}`}
                  className="group w-[300px] shrink-0 overflow-hidden rounded-[26px] border border-white/10 bg-white/5 backdrop-blur-2xl transition duration-300 hover:border-amber-400/30"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.alt}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/70 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900">
                      {course.badge}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
                        {course.level}
                      </span>
                       <span className="text-lg font-bold text-amber-300">
                        {course.price}
                      </span>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold">{course.title}</h3>

                    <p className="mt-2 text-sm leading-6 text-white/65">
                      {course.desc}
                    </p>

                    <div className="mt-5 flex gap-2.5">
                      <Link
                        to="/courses"
                        className="flex-1 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 px-3.5 py-2.5 text-center text-sm font-semibold text-white transition duration-300 hover:scale-[1.02]"
                      >
                        Xem chi tiết
                      </Link>

                      <Link
                        to="/student/overview"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-3.5 py-2.5 text-sm font-semibold text-white/80 transition duration-300 hover:border-amber-400 hover:text-white"
                      >
                        Học ngay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="w-full px-5 pb-14 pt-6 md:px-6 xl:px-10 2xl:px-14">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={revealUp}
            className="overflow-hidden rounded-[34px] border border-white/10 bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-amber-400/15 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl md:p-8"
          >
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Bắt đầu ngay hôm nay
                </p>
                <h2 className="mt-3 text-xl font-black leading-tight md:text-3xl">
                  Đừng để tài khoản mới chỉ dừng lại ở bước đăng ký
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70 md:text-base">
                  Bạn đã có tài khoản. Giờ là lúc biến nó thành một hành trình
                  học tập thực sự với khóa học phù hợp, mục tiêu rõ ràng và trải
                  nghiệm học hiện đại.
                </p>
              </div>

              <div className="flex flex-col gap-3 md:items-end">
                <Link
                  to="/courses"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-center text-sm font-semibold text-slate-900 transition duration-300 hover:scale-[1.03]"
                >
                  Khám phá tất cả khóa học
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/student/overview"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-center text-sm font-semibold text-white transition duration-300 hover:border-amber-400"
                >
                  <LayoutDashboard size={16} />
                  Vào dashboard học tập
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}

