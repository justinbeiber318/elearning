import { motion } from "framer-motion";
import {
  CalendarDays,
  Clock3,
  Users,
  FilePenLine,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

const schedules = [
  {
    id: 1,
    date: "15/04/2026",
    time: "09:00",
    title: "Mentoring React Basic",
    type: "Nhóm",
  },
  {
    id: 2,
    date: "15/04/2026",
    time: "14:00",
    title: "Review Assignment Python",
    type: "Chấm bài",
  },
  {
    id: 3,
    date: "16/04/2026",
    time: "19:30",
    title: "1:1 với học viên risk cao",
    type: "Cá nhân",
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

export default function MentorSchedule() {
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
          mentor schedule
        </p>
        <h1 className="mt-2 text-3xl font-bold">Lịch mentoring</h1>
        <p className="mt-2 text-white/60">
          Quản lý lịch mentoring, lịch chấm bài và các buổi 1:1 với học viên.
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
            <p className="text-sm text-white/60">Tổng lịch tuần này</p>
            <CalendarDays className="text-cyan-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-cyan-300">9</h3>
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
            <p className="text-sm text-white/60">Buổi nhóm</p>
            <Users className="text-amber-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-amber-300">4</h3>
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
            <p className="text-sm text-white/60">1:1 / review</p>
            <UserRound className="text-emerald-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-emerald-300">5</h3>
        </motion.div>
      </div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.2}
        variants={fadeUp}
        className="relative z-10 space-y-4"
      >
        {schedules.map((item, index) => (
          <motion.div
            key={item.id}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            custom={0.05 * index}
            variants={fadeUp}
            whileHover={{ y: -4 }}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
          >
            <div className="absolute -right-8 top-0 h-24 w-24 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="relative z-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-white/60">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} className="text-amber-300" />
                    {item.date}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock3 size={15} className="text-cyan-300" />
                    {item.time}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-sm ${
                    item.type === "Nhóm"
                      ? "bg-cyan-400/10 text-cyan-300"
                      : item.type === "Chấm bài"
                      ? "bg-amber-400/10 text-amber-300"
                      : "bg-emerald-400/10 text-emerald-300"
                  }`}
                >
                  {item.type}
                </span>

                <button className="inline-flex items-center gap-2 text-amber-400 hover:underline">
                  Chi tiết
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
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
          <FilePenLine className="text-cyan-300" size={20} />
          <h3 className="text-xl font-semibold">Nhắc việc trong ngày</h3>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Chuẩn bị slide trợ giảng cho React Basic
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Chấm xong bài Python trước 17:00
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Gọi nhắc học viên rủi ro cao lúc 19:30
          </div>
        </div>
      </motion.div>
    </div>
  );
}