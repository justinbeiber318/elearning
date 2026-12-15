import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Users,
  TrendingUp,
  CircleCheckBig,
  TriangleAlert,
  ArrowUpRight,
  UserRound,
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

export default function MentorStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch(apiUrl("analytics/risk-students"));
        const data = await res.json();

        if (data?.success) {
          const mappedStudents = (data.students || []).map((student) => {
            let progress = 80;

            if (student.risk === "Cao") progress = 20;
            else if (student.risk === "Trung binh") progress = 50;

            let attendance = "Tốt";
            if (student.risk === "Cao") attendance = "Thấp";
            else if (student.risk === "Trung binh") attendance = "Trung bình";

            return {
              id: student.id,
              name: student.full_name,
              course: "Đang cập nhật",
              progress,
              attendance,
              risk: student.risk,
              email: student.email,
              login_count: student.login_count,
              session_count: student.session_count,
              inactive_days: student.inactive_days,
              total_learning_time: student.total_learning_time,
            };
          });

          setStudents(mappedStudents);
        }
      } catch (error) {
        console.error("Loi fetch mentor students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const total = students.length;
  const highRisk = students.filter((s) => s.risk === "Cao").length;
  const avgProgress = total
    ? Math.round(students.reduce((sum, s) => sum + s.progress, 0) / total)
    : 0;

  const stableGroup = students.filter((s) => s.risk === "Thap").length;
  const mediumGroup = students.filter((s) => s.risk === "Trung binh").length;

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-red-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
          mentor students
        </p>
        <h1 className="mt-2 text-3xl font-bold">Học viên phụ trách</h1>
        <p className="mt-2 text-white/60">
          Theo dõi tiến độ, điểm danh và mức độ rủi ro của từng học viên.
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
            <p className="text-sm text-white/60">Tổng học viên</p>
            <Users className="text-cyan-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-cyan-300">{total}</h3>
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
            <p className="text-sm text-white/60">Tiến độ trung bình</p>
            <TrendingUp className="text-amber-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-amber-300">{avgProgress}%</h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.15}
          variants={fadeUp}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-red-400/20 bg-red-400/5 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Nhóm rủi ro cao</p>
            <TriangleAlert className="text-red-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-red-300">{highRisk}</h3>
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
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserRound className="text-cyan-300" size={20} />
            <h2 className="text-2xl font-semibold">Danh sách học viên</h2>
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
                <th className="px-6 py-4">Họ tên</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Tiến độ</th>
                <th className="px-6 py-4">Điểm danh</th>
                <th className="px-6 py-4">Rủi ro</th>
                <th className="px-6 py-4">Không đăng nhập</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="border-t border-white/10">
                  <td colSpan="7" className="px-6 py-6 text-center text-white/60">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr className="border-t border-white/10">
                  <td colSpan="7" className="px-6 py-6 text-center text-white/60">
                    Chưa có dữ liệu học viên.
                  </td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <motion.tr
                    key={student.id}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    custom={0.05 * index}
                    variants={fadeUp}
                    className="border-t border-white/10"
                  >
                    <td className="px-6 py-5">{student.name}</td>
                    <td className="px-6 py-5">{student.email}</td>

                    <td className="px-6 py-5">
                      <div className="w-[170px]">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-white/60">Progress</span>
                          <span className="font-medium text-amber-300">
                            {student.progress}%
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-white/10">
                          <div
                            className={`h-2.5 rounded-full ${
                              student.progress >= 60
                                ? "bg-cyan-300"
                                : student.progress >= 40
                                ? "bg-amber-300"
                                : "bg-red-300"
                            }`}
                            style={{ width: `${student.progress}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          student.attendance === "Tốt"
                            ? "bg-emerald-400/15 text-emerald-300"
                            : student.attendance === "Trung bình"
                            ? "bg-amber-400/15 text-amber-300"
                            : "bg-red-400/15 text-red-300"
                        }`}
                      >
                        {student.attendance}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          student.risk === "Thap"
                            ? "bg-emerald-400/15 text-emerald-300"
                            : student.risk === "Trung binh"
                            ? "bg-amber-400/15 text-amber-300"
                            : "bg-red-400/15 text-red-300"
                        }`}
                      >
                        {student.risk}
                      </span>
                    </td>

                    <td className="px-6 py-5">{student.inactive_days} ngày</td>

                    <td className="px-6 py-5">
                      <button className="inline-flex items-center gap-2 text-cyan-400 hover:underline">
                        Xem tiến độ
                        <ArrowUpRight size={15} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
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
        className="relative z-10 grid gap-6 md:grid-cols-3"
      >
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <CircleCheckBig className="text-emerald-300" size={20} />
            <h3 className="text-xl font-semibold">Nhóm ổn định</h3>
          </div>
          <p className="mt-4 text-white/70">
            Hiện có {stableGroup} học viên đang ở mức an toàn và ít cần can thiệp.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-amber-300" size={20} />
            <h3 className="text-xl font-semibold">Nhóm cần theo dõi</h3>
          </div>
          <p className="mt-4 text-white/70">
            Có {mediumGroup} học viên cần được nhắc nhở đều đặn hơn.
          </p>
        </div>

        <div className="rounded-3xl border border-red-400/20 bg-red-400/5 p-6 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <TriangleAlert className="text-red-300" size={20} />
            <h3 className="text-xl font-semibold">Nhóm nguy cơ cao</h3>
          </div>
          <p className="mt-4 text-white/70">
            Có {highRisk} học viên cần mentoring 1:1 hoặc can thiệp sớm.
          </p>
        </div>
      </motion.div>
    </div>
  );
}