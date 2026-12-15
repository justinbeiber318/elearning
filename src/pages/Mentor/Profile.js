import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Briefcase,
  FileText,
  Sparkles,
} from "lucide-react";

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

export default function MentorProfile() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
          mentor profile
        </p>
        <h1 className="mt-2 text-3xl font-bold">Hồ sơ Mentor</h1>
        <p className="mt-2 text-white/60">
          Thông tin tài khoản, chuyên môn và khu vực phụ trách.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="show"
        custom={0.08}
        variants={fadeUp}
        className="relative z-10 max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 grid gap-6 md:grid-cols-2">
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3">
                <UserRound className="text-cyan-300" size={20} />
              </div>
              <div>
                <p className="text-sm text-white/60">Họ tên</p>
                <h2 className="mt-1 text-xl font-semibold">
                  {user?.full_name || "Mentor"}
                </h2>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-3">
                <Mail className="text-amber-300" size={20} />
              </div>
              <div>
                <p className="text-sm text-white/60">Email</p>
                <p className="mt-1 text-lg">{user?.email || "mentor@email.com"}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3">
                <ShieldCheck className="text-emerald-300" size={20} />
              </div>
              <div>
                <p className="text-sm text-white/60">Vai trò</p>
                <p className="mt-1 text-lg uppercase text-cyan-300">
                  {user?.role || "mentor"}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/10 p-3">
                <Briefcase className="text-violet-300" size={20} />
              </div>
              <div>
                <p className="text-sm text-white/60">Chuyên môn</p>
                <p className="mt-1 text-lg">Frontend, JavaScript, React</p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.16}
          variants={fadeUp}
          className="relative z-10 mt-6 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-6"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3">
              <FileText className="text-cyan-300" size={20} />
            </div>
            <div>
              <p className="text-sm text-white/60">Ghi chú</p>
              <p className="mt-2 text-white/75">
                Hỗ trợ học viên theo dõi tiến độ, mentoring định kỳ và can thiệp
                sớm với nhóm có nguy cơ bỏ học.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.22}
          variants={fadeUp}
          className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-400/10 via-blue-500/10 to-amber-400/10 p-5"
        >
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 flex items-center gap-3">
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}