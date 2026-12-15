import { motion } from "framer-motion";
import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import Reveal from "../animations/ScrollRevealAnimation";

const teachers = [
  {
    name: "TS. Phạm Đức Long",
    role: "Giám đốc học thuật",
    bio: "Hơn 12 năm kinh nghiệm xây dựng chương trình đào tạo, cố vấn học thuật và triển khai mô hình học tập ứng dụng trong môi trường số.",
    icon: GraduationCap,
  },
  {
    name: "ThS. Hoàng Mai Linh",
    role: "Trưởng bộ môn Công nghệ",
    bio: "Phụ trách phát triển nội dung chuyên ngành công nghệ, đào tạo thực chiến và kết nối kiến thức nền tảng với nhu cầu doanh nghiệp.",
    icon: Award,
  },
  {
    name: "Nguyễn Khánh Duy",
    role: "Chuyên gia Marketing",
    bio: "Có kinh nghiệm triển khai chiến lược digital marketing, performance và tư vấn định hướng ứng dụng marketing thực tế cho học viên.",
    icon: BriefcaseBusiness,
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.08,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function FacultySection() {
  return (
    <section className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#07111e] to-[#020617]" />
      <div className="absolute -top-20 left-1/4 h-[500px] w-[500px] bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-blue-300">
              Đội ngũ giảng viên
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Chuyên gia giảng dạy với
              <span className="text-amber-400"> kinh nghiệm thực chiến</span>
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-300 md:text-lg">
              Đội ngũ giảng viên không chỉ vững chuyên môn mà còn hiểu cách
              chuyển hóa kiến thức thành trải nghiệm học tập dễ tiếp cận, dễ áp
              dụng và phù hợp với nhu cầu nghề nghiệp thực tế.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-14 grid gap-8 md:grid-cols-3"
          >
            {teachers.map((teacher) => {
              const Icon = teacher.icon;

              return (
                <motion.div
                  key={teacher.name}
                  variants={item}
                  whileHover={{ y: -8, scale: 1.01 }}
                  className="group relative"
                >
                  <div className="relative rounded-[24px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]">
                    <div className="relative rounded-[24px] border border-white/10 bg-[#020617]/90 p-7 text-center backdrop-blur-xl transition-all duration-500 group-hover:shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
                      <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-blue-500/15 to-amber-500/15 text-amber-300">
                        <Icon size={34} />
                      </div>

                      <h3 className="mt-5 text-xl font-semibold text-white">
                        {teacher.name}
                      </h3>

                      <p className="mt-2 text-sm font-medium text-blue-300">
                        {teacher.role}
                      </p>

                      <p className="mt-4 text-sm leading-7 text-slate-400">
                        {teacher.bio}
                      </p>

                      <div className="mt-6 flex items-center justify-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                          Mentor · Coach · Practitioner
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}