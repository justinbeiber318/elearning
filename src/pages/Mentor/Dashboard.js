import { motion, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  TriangleAlert,
  TrendingUp,
  MessageSquareMore,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import { apiUrl } from "../../api";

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

function AnimatedNumber({ value, duration = 1.4 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, value || 0, {
      duration,
      ease: "easeOut",
      onUpdate(latest) {
        setDisplay(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [value, duration]);

  return <span>{display}</span>;
}

export default function MentorDashboard() {
  const [riskStudents, setRiskStudents] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [riskRes, recentRes] = await Promise.all([
          fetch(apiUrl("analytics/risk-students")),
          fetch(apiUrl("analytics/admin/recent-activities")),
        ]);

        const riskData = await riskRes.json();
        const recentData = await recentRes.json();

        if (riskData?.success) {
          setRiskStudents(riskData.students || []);
        }

        if (recentData?.success) {
          setRecentActivities(recentData.activities || []);
        }
      } catch (error) {
        console.error("Loi fetch mentor dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickAlerts = useMemo(() => {
    return riskStudents
      .filter((student) => student.risk === "Cao" || student.risk === "Trung binh")
      .sort((a, b) => b.risk_score - a.risk_score)
      .slice(0, 3)
      .map((student) => ({
        student: student.full_name,
        course: "Đang cập nhật",
        risk: student.risk,
        reason:
          student.inactive_days >= 7
            ? `${student.inactive_days} ngày không đăng nhập`
            : student.total_learning_time < 1800
            ? "Thời gian học rất thấp"
            : "Tần suất học đang giảm",
      }));
  }, [riskStudents]);

  const stats = useMemo(() => {
    const totalStudents = riskStudents.length;
    const highRisk = riskStudents.filter((s) => s.risk === "Cao").length;
    const mediumRisk = riskStudents.filter((s) => s.risk === "Trung binh").length;
    const stable = riskStudents.filter((s) => s.risk === "Thap").length;

    return {
      classes: 6,
      totalStudents,
      mentoringThisWeek: Math.max(recentActivities.length, 0),
      highRisk,
      mediumRisk,
      stable,
    };
  }, [riskStudents, recentActivities]);

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-red-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
          Mentor workspace
        </p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">
          Dashboard Mentor
        </h1>
        <p className="mt-3 max-w-3xl text-white/60">
          Theo dõi lớp học, học viên, lịch mentoring và phát hiện sớm các học
          sinh có dấu hiệu giảm tương tác.
        </p>
      </motion.div>

      <div className="relative z-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <motion.div
          initial="hidden"
          animate="show"
          custom={0.05}
          variants={fadeUp}
          whileHover={{ y: -6, scale: 1.01 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(34,211,238,0.08)]"
        >
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-cyan-400/10 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-sm text-white/60">Lớp đang phụ trách</p>
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2">
              <BookOpen className="text-cyan-300" size={20} />
            </div>
          </div>
          <h3 className="relative z-10 mt-4 text-3xl font-bold text-cyan-300">
            <AnimatedNumber value={stats.classes} />
          </h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.1}
          variants={fadeUp}
          whileHover={{ y: -6, scale: 1.01 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(245,158,11,0.08)]"
        >
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-amber-400/10 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-sm text-white/60">Học viên theo dõi</p>
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-2">
              <GraduationCap className="text-amber-300" size={20} />
            </div>
          </div>
          <h3 className="relative z-10 mt-4 text-3xl font-bold text-amber-300">
            <AnimatedNumber value={stats.totalStudents} />
          </h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.15}
          variants={fadeUp}
          whileHover={{ y: -6, scale: 1.01 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(52,211,153,0.08)]"
        >
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-emerald-400/10 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-sm text-white/60">Hoạt động gần đây</p>
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-2">
              <CalendarDays className="text-emerald-300" size={20} />
            </div>
          </div>
          <h3 className="relative z-10 mt-4 text-3xl font-bold text-emerald-300">
            <AnimatedNumber value={recentActivities.length} />
          </h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.2}
          variants={fadeUp}
          whileHover={{ y: -6, scale: 1.01 }}
          className="relative overflow-hidden rounded-3xl border border-red-400/20 bg-red-400/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(248,113,113,0.08)]"
        >
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-red-400/10 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-sm text-white/60">Học viên rủi ro</p>
            <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-2">
              <TriangleAlert className="text-red-300" size={20} />
            </div>
          </div>
          <h3 className="relative z-10 mt-4 text-3xl font-bold text-red-300">
            <AnimatedNumber value={stats.highRisk} />
          </h3>
        </motion.div>
      </div>

      <div className="relative z-10 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.05}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(34,211,238,0.05)]"
        >
          <div className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative z-10 mb-5 flex items-center gap-2">
            <TrendingUp size={20} className="text-cyan-300" />
            <h2 className="text-2xl font-semibold">Hoạt động gần đây</h2>
          </div>

          <div className="relative z-10 space-y-4">
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 px-4 py-4 text-white/60">
                Đang tải dữ liệu...
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 px-4 py-4 text-white/60">
                Chưa có hoạt động gần đây.
              </div>
            ) : (
              recentActivities.map((item, index) => (
                <motion.div
                  key={`${item.type}-${item.created_at}-${index}`}
                  whileHover={{ x: 6 }}
                  className="rounded-2xl border border-white/10 bg-[#0b1220]/70 px-4 py-4"
                >
                  <p>{item.text}</p>
                  <p className="mt-2 text-xs text-white/45">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString("vi-VN")
                      : ""}
                  </p>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.1}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-red-400/20 bg-red-400/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(248,113,113,0.08)]"
        >
          <div className="absolute -right-12 top-0 h-36 w-36 rounded-full bg-red-400/10 blur-3xl" />
          <div className="relative z-10 mb-5 flex items-center gap-2">
            <TriangleAlert size={20} className="text-red-300" />
            <h2 className="text-2xl font-semibold">Cảnh báo nhanh</h2>
          </div>

          <div className="relative z-10 space-y-4">
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4 text-white/60">
                Đang tải cảnh báo...
              </div>
            ) : quickAlerts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4 text-white/60">
                Chưa có cảnh báo nổi bật.
              </div>
            ) : (
              quickAlerts.map((item, index) => (
                <motion.div
                  key={`${item.student}-${index}`}
                  whileHover={{ x: 6 }}
                  className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{item.student}</h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        item.risk === "Cao"
                          ? "bg-red-400/15 text-red-300"
                          : "bg-amber-400/15 text-amber-300"
                      }`}
                    >
                      {item.risk}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-white/60">{item.course}</p>
                  <p className="mt-2 text-sm text-white/75">{item.reason}</p>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      <div className="relative z-10 grid gap-6 xl:grid-cols-3">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.15}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(245,158,11,0.05)]"
        >
          <div className="absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative z-10 flex items-center gap-2">
            <CalendarDays size={20} className="text-amber-300" />
            <h3 className="text-xl font-semibold">Lịch hôm nay</h3>
          </div>
          <div className="relative z-10 mt-5 space-y-3 text-white/75">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              09:00 - Mentoring React Basic
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              14:00 - Review assignment Python
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              19:30 - 1:1 với học viên risk cao
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.2}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(34,211,238,0.05)]"
        >
          <div className="absolute -right-10 bottom-0 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative z-10 flex items-center gap-2">
            <MessageSquareMore size={20} className="text-cyan-300" />
            <h3 className="text-xl font-semibold">Feedback chờ xử lý</h3>
          </div>
          <div className="relative z-10 mt-5 space-y-3 text-white/75">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              5 bài tập cần chấm
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              3 câu hỏi học viên chưa phản hồi
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              2 mentor note cần cập nhật
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.25}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(52,211,153,0.05)]"
        >
          <div className="absolute left-1/2 top-0 h-32 w-32 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative z-10 flex items-center gap-2">
            <GraduationCap size={20} className="text-emerald-300" />
            <h3 className="text-xl font-semibold">Tỷ lệ tiến bộ</h3>
          </div>
          <div className="relative z-10 mt-5 space-y-3 text-white/75">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              {stats.stable} học viên đang ở mức an toàn
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              {stats.mediumRisk} học viên cần theo dõi thêm
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              {stats.highRisk} học viên nằm trong nhóm nguy cơ
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.3}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-cyan-400/10 via-blue-500/10 to-amber-400/10 p-6 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-cyan-300">
              <Activity size={18} />
              <span className="text-sm uppercase tracking-[0.2em]">
                mentor insight
              </span>
            </div>
            <h3 className="mt-2 text-2xl font-bold">
              Dashboard mentor đang lấy dữ liệu từ activity và risk thật
            </h3>
            <p className="mt-2 max-w-2xl text-white/65">
              Phần hoạt động gần đây lấy từ login logs và lesson sessions, còn cảnh
              báo nhanh lấy từ API risk students để mentor ưu tiên can thiệp sớm.
            </p>
          </div>

          <button className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-semibold text-slate-900 transition hover:scale-[1.03]">
            Xem chi tiết
            <ArrowUpRight size={18} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}