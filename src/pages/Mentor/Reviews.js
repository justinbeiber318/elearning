import { motion } from "framer-motion";
import {
  FilePenLine,
  Clock3,
  CheckCircle2,
  BookOpen,
  ArrowUpRight,
  MessageSquareMore,
} from "lucide-react";

const reviews = [
  {
    id: 1,
    student: "Nguyễn Văn A",
    assignment: "React Todo App",
    course: "React Basic",
    status: "Chờ chấm",
  },
  {
    id: 2,
    student: "Trần Thị B",
    assignment: "Data Cleaning Exercise",
    course: "Python Data Science",
    status: "Đã phản hồi",
  },
  {
    id: 3,
    student: "Lê Văn C",
    assignment: "JS Closure Practice",
    course: "JavaScript Advanced",
    status: "Chờ chấm",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: "easeOut",
    },
  }),
};

export default function MentorReviews() {
  const pending = reviews.filter((item) => item.status === "Chờ chấm").length;
  const reviewed = reviews.filter((item) => item.status === "Đã phản hồi").length;

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-amber-300">
          theo dõi và hỗ trợ học viên
        </p>
        <h1 className="mt-2 text-3xl font-bold">Chấm và phản hồi bài tập</h1>
        <p className="mt-2 text-white/60">
          Theo dõi bài tập cần chấm, trạng thái phản hồi và tiến độ hỗ trợ học viên.
        </p>
      </motion.div>

      <div className="relative z-10 grid gap-6 md:grid-cols-3">
        <motion.div
          initial="hidden"
          animate="show"
          custom={0.05}
          variants={fadeUp}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Tổng bài tập</p>
            <BookOpen className="text-cyan-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-cyan-300">{reviews.length}</h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.1}
          variants={fadeUp}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Chờ chấm</p>
            <Clock3 className="text-amber-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-amber-300">{pending}</h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.15}
          variants={fadeUp}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Đã phản hồi</p>
            <CheckCircle2 className="text-emerald-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-emerald-300">{reviewed}</h3>
        </motion.div>
      </div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.2}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilePenLine className="text-amber-300" size={20} />
            <h2 className="text-2xl font-semibold">Danh sách bài tập</h2>
          </div>

          <button className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-amber-400 hover:text-white">
            Bộ lọc
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4">Học viên</th>
                <th className="px-6 py-4">Bài tập</th>
                <th className="px-6 py-4">Khóa học</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((item, index) => (
                <motion.tr
                  key={item.id}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  custom={0.05 * index}
                  variants={fadeUp}
                  className="border-t border-white/10"
                >
                  <td className="px-6 py-4">{item.student}</td>
                  <td className="px-6 py-4">{item.assignment}</td>
                  <td className="px-6 py-4">{item.course}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.status === "Chờ chấm"
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-emerald-400/15 text-emerald-300"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="inline-flex items-center gap-2 text-amber-400 hover:underline">
                      Mở bài tập
                      <ArrowUpRight size={15} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.28}
        variants={fadeUp}
        className="relative z-10 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2">
          <MessageSquareMore className="text-cyan-300" size={20} />
          <h3 className="text-xl font-semibold">Gợi ý quy trình phản hồi</h3>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Đọc nhanh rubric và tiêu chí bài tập
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Nhận xét theo điểm mạnh và lỗi cần sửa
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Gợi ý bước tiếp theo cho học viên
          </div>
        </div>
      </motion.div>
    </div>
  );
}