import { motion } from "framer-motion";
import { Award, BarChart3, BookOpen, Users } from "lucide-react";
import Reveal from "../animations/ScrollRevealAnimation";

const stats = [
  { value: "10+", label: "Năm kinh nghiệm triển khai đào tạo số" },
  { value: "50+", label: "Chương trình chuyên sâu và thực chiến" },
  { value: "12K+", label: "Học viên đã tham gia học tập" },
];

const features = [
  {
    icon: BookOpen,
    title: "Quản trị khóa học tập trung",
    desc: "Tạo khóa học, bài giảng, tài liệu, bài kiểm tra và lịch học trên một hệ thống thống nhất, giúp đội ngũ vận hành tiết kiệm thời gian và chuẩn hóa toàn bộ quy trình đào tạo.",
  },
  {
    icon: Users,
    title: "Tối ưu tuyển sinh và chuyển đổi",
    desc: "Kết hợp CTA, form tư vấn, landing page chương trình và nội dung truyền thông để tăng tỷ lệ chuyển đổi từ người quan tâm sang học viên đăng ký thực tế.",
  },
  {
    icon: BarChart3,
    title: "Theo dõi vận hành theo thời gian thực",
    desc: "Kiểm soát tiến độ học tập, lớp học, doanh thu, tỷ lệ hoàn thành khóa học và hiệu quả giảng dạy thông qua dashboard trực quan và dễ theo dõi.",
  },
  {
    icon: Award,
    title: "Nâng tầm hình ảnh học viện số",
    desc: "Thiết kế theo phong cách học thuật hiện đại, kết hợp sự chuyên nghiệp của môi trường giáo dục với trải nghiệm số hóa phù hợp cho mô hình đào tạo hiện nay.",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

export default function AboutSection() {
  return (
    <section className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#071226] to-[#020617]" />
      <div className="absolute left-0 top-0 h-[420px] w-[420px] bg-blue-600/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-[420px] w-[420px] bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal>
          <div>
            <span className="inline-flex items-center rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.22em] text-amber-300">
              Giới thiệu nền tảng
            </span>

            <h2 className="mt-6 max-w-3xl text-4xl font-bold leading-tight md:text-5xl">
              Học viện số hiện đại kết hợp giữa
              <span className="text-amber-400"> hình ảnh học thuật </span>
              và mục tiêu tăng trưởng tuyển sinh
            </h2>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
              Website được xây dựng theo tư duy của một đơn vị đào tạo chuyên
              nghiệp: có cấu trúc giới thiệu rõ ràng, nội dung thuyết phục,
              chương trình học bài bản, đội ngũ giảng viên nổi bật, quy trình
              đăng ký minh bạch và hệ thống CTA giúp tăng tỷ lệ chuyển đổi.
            </p>

            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-400">
              Không chỉ đẹp về mặt giao diện, nền tảng còn hỗ trợ vận hành đào
              tạo số theo hướng đồng bộ hơn, giúp doanh nghiệp, học viện hoặc
              trung tâm dễ dàng mở rộng quy mô mà vẫn giữ được trải nghiệm học
              tập chuyên nghiệp.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
                >
                  <p className="text-3xl font-bold text-amber-400">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="relative"
          >
            <div className="absolute left-6 top-10 bottom-10 hidden w-px bg-gradient-to-b from-blue-500/0 via-blue-400/40 to-amber-400/0 md:block" />

            <div className="space-y-5">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    variants={item}
                    whileHover={{ y: -6, scale: 1.01 }}
                    className="group relative"
                  >
                    {index !== features.length - 1 && (
                      <div className="absolute left-6 top-[84px] hidden h-10 w-px bg-gradient-to-b from-blue-400/50 to-amber-400/20 md:block" />
                    )}

                    <div className="relative rounded-[24px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]">
                      <div className="relative flex gap-5 rounded-[24px] border border-white/10 bg-[#020617]/90 p-6 backdrop-blur-xl transition-all duration-500 group-hover:border-amber-400/20 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
                        <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/20 text-amber-300">
                          <Icon size={22} />
                        </div>

                        <div className="relative z-10">
                          <div className="mb-2 flex items-center gap-3">
                            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-300">
                              0{index + 1}
                            </span>
                            <span className="h-px w-10 bg-gradient-to-r from-blue-400/60 to-transparent" />
                          </div>

                          <h3 className="text-lg font-semibold text-white md:text-xl">
                            {feature.title}
                          </h3>

                          <p className="mt-3 text-sm leading-7 text-slate-400 md:text-[15px]">
                            {feature.desc}
                          </p>
                        </div>

                        <div className="absolute inset-0 rounded-[24px] opacity-0 transition duration-500 group-hover:opacity-100">
                          <div className="absolute inset-0 rounded-[24px] bg-gradient-to-r from-blue-500/8 via-transparent to-amber-500/8" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}