import { motion, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Users,
  CalendarDays,
  CircleCheckBig,
  ArrowUpRight,
  Clock3,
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

function AnimatedNumber({ value, suffix = "", duration = 1.3 }) {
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

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

function SummaryCard({ title, value, suffix, icon, color, delay }) {
  const Icon = icon;

  return (
    <motion.div
      initial="hidden"
      animate="show"
      custom={delay}
      variants={fadeUp}
      whileHover={{ y: -6, scale: 1.01 }}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
    >
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl ${color.glow}`} />
      <div className="relative z-10 flex items-center justify-between">
        <p className="text-sm text-white/60">{title}</p>
        <div className={`rounded-2xl border p-2 ${color.wrapper}`}>
          <Icon className={color.icon} size={20} />
        </div>
      </div>
      <h3 className={`relative z-10 mt-4 text-3xl font-bold ${color.text}`}>
        <AnimatedNumber value={value} suffix={suffix} />
      </h3>
    </motion.div>
  );
}

export default function MentorMyClasses() {
  const [classes, setClasses] = useState([]);
  const [riskStudents, setRiskStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClassesData = async () => {
      try {
        const [coursesRes, riskRes] = await Promise.all([
          fetch("http://localhost:5000/api/courses"),
          fetch("http://localhost:5000/api/analytics/risk-students"),
        ]);

        const coursesData = await coursesRes.json();
        const riskData = await riskRes.json();

        if (coursesData?.success) {
          const mappedClasses = (coursesData.courses || coursesData.data || []).map(
            (item, index) => {
              const students =
                Number(item.students_count) ||
                Number(item.total_students) ||
                Number(item.students) ||
                0;

              const completion =
                Number(item.completion) ||
                Number(item.progress) ||
                Number(item.completion_rate) ||
                0;

              return {
                id: item.id,
                name: item.title || item.name || `Lớp ${index + 1}`,
                students,
                completion,
                schedule: item.schedule || "Đang cập nhật",
                status: item.status || "Đang hoạt động",
              };
            }
          );

          setClasses(mappedClasses);
        }

        if (riskData?.success) {
          setRiskStudents(riskData.students || []);
        }
      } catch (error) {
        console.error("Loi fetch mentor classes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClassesData();
  }, []);

  const summary = useMemo(() => {
    const totalClasses = classes.length;
    const totalStudentsFromClasses = classes.reduce(
      (sum, item) => sum + Number(item.students || 0),
      0
    );
    const totalStudentsFromRisk = riskStudents.length;

    const totalStudents =
      totalStudentsFromClasses > 0 ? totalStudentsFromClasses : totalStudentsFromRisk;

    const avgCompletion = totalClasses
      ? Math.round(
          classes.reduce((sum, item) => sum + Number(item.completion || 0), 0) /
            totalClasses
        )
      : 0;

    const activeClasses = classes.filter(
      (item) => item.status === "Đang hoạt động"
    ).length;

    return {
      totalClasses,
      totalStudents,
      avgCompletion,
      activeClasses,
    };
  }, [classes, riskStudents]);

  const featuredClass = useMemo(() => {
    if (!classes.length) return null;
    return [...classes].sort((a, b) => Number(b.completion) - Number(a.completion))[0];
  }, [classes]);

  const weakClass = useMemo(() => {
    if (!classes.length) return null;
    return [...classes].sort((a, b) => Number(a.completion) - Number(b.completion))[0];
  }, [classes]);

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-24 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
          mentor classes
        </p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">
          Lớp học của tôi
        </h1>
        <p className="mt-3 max-w-3xl text-white/60">
          Quản lý các lớp, theo dõi tiến độ chung, số lượng học viên và trạng thái
          hoạt động của từng lớp.
        </p>
      </motion.div>

      <div className="relative z-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Tổng số lớp"
          value={summary.totalClasses}
          icon={BookOpen}
          delay={0.05}
          color={{
            glow: "bg-cyan-400/10",
            wrapper: "border-cyan-400/20 bg-cyan-400/10",
            icon: "text-cyan-300",
            text: "text-cyan-300",
          }}
        />

        <SummaryCard
          title="Tổng học viên"
          value={summary.totalStudents}
          icon={Users}
          delay={0.1}
          color={{
            glow: "bg-amber-400/10",
            wrapper: "border-amber-400/20 bg-amber-400/10",
            icon: "text-amber-300",
            text: "text-amber-300",
          }}
        />

        <SummaryCard
          title="Tiến độ trung bình"
          value={summary.avgCompletion}
          suffix="%"
          icon={CircleCheckBig}
          delay={0.15}
          color={{
            glow: "bg-emerald-400/10",
            wrapper: "border-emerald-400/20 bg-emerald-400/10",
            icon: "text-emerald-300",
            text: "text-emerald-300",
          }}
        />

        <SummaryCard
          title="Lớp đang hoạt động"
          value={summary.activeClasses}
          icon={CalendarDays}
          delay={0.2}
          color={{
            glow: "bg-violet-400/10",
            wrapper: "border-violet-400/20 bg-violet-400/10",
            icon: "text-violet-300",
            text: "text-violet-300",
          }}
        />
      </div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.25}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative z-10 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Danh sách lớp phụ trách</h2>
            <p className="mt-1 text-white/55">
              Theo dõi nhanh tình trạng vận hành từng lớp học.
            </p>
          </div>

          <button className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-amber-400 hover:text-white">
            Xuất dữ liệu
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4">Tên lớp</th>
                <th className="px-6 py-4">Số học viên</th>
                <th className="px-6 py-4">Tiến độ chung</th>
                <th className="px-6 py-4">Lịch học</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr className="border-t border-white/10">
                  <td colSpan="6" className="px-6 py-6 text-center text-white/60">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : classes.length === 0 ? (
                <tr className="border-t border-white/10">
                  <td colSpan="6" className="px-6 py-6 text-center text-white/60">
                    Chưa có dữ liệu lớp học.
                  </td>
                </tr>
              ) : (
                classes.map((item, index) => (
                  <motion.tr
                    key={item.id}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    custom={0.05 * index}
                    variants={fadeUp}
                    className="border-t border-white/10"
                  >
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="mt-1 text-sm text-white/50">
                          Class ID: #{item.id}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="inline-flex items-center gap-2 text-white/80">
                        <Users size={16} className="text-cyan-300" />
                        {item.students} học viên
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="w-[180px]">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-white/60">Progress</span>
                          <span className="font-medium text-amber-300">
                            {item.completion}%
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-white/10">
                          <div
                            className={`h-2.5 rounded-full ${
                              item.completion >= 60
                                ? "bg-cyan-300"
                                : item.completion >= 40
                                ? "bg-amber-300"
                                : "bg-red-300"
                            }`}
                            style={{ width: `${item.completion}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="inline-flex items-center gap-2 text-white/75">
                        <Clock3 size={16} className="text-amber-300" />
                        {item.schedule}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.status === "Đang hoạt động"  
                            ? "bg-emerald-400/15 text-emerald-300"
                            : "bg-amber-400/15 text-amber-300"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <button className="inline-flex items-center gap-2 text-amber-400 transition hover:underline">
                        Xem chi tiết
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

      <div className="relative z-10 grid gap-6 xl:grid-cols-3">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.3}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="absolute -left-8 top-0 h-28 w-28 rounded-full bg-cyan-400/10 blur-3xl" />
          <h3 className="relative z-10 text-xl font-semibold">Lớp nổi bật</h3>
          <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            <p className="font-semibold text-cyan-300">
              {featuredClass?.name || "Chưa có dữ liệu"}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {featuredClass
                ? `Tiến độ hiện tại ${featuredClass.completion}%, là lớp đang có kết quả tốt nhất.`
                : "Khi có dữ liệu lớp học, hệ thống sẽ tự chọn lớp nổi bật."}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.35}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-amber-400/10 blur-3xl" />
          <h3 className="relative z-10 text-xl font-semibold">Cần chú ý</h3>
          <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            <p className="font-semibold text-amber-300">
              {weakClass?.name || "Chưa có dữ liệu"}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {weakClass
                ? `Tiến độ hiện tại ${weakClass.completion}%, nên tăng mentoring và nhắc deadline cho lớp này.`
                : "Khi có dữ liệu lớp học, hệ thống sẽ tự gợi ý lớp cần chú ý."}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.4}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="absolute left-1/2 top-0 h-28 w-28 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
          <h3 className="relative z-10 text-xl font-semibold">Gợi ý hành động</h3>
          <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            <p className="font-semibold text-emerald-300">Tăng 1 buổi review/tuần</p>
            <p className="mt-2 text-sm text-white/65">
              Ưu tiên cho các lớp có tiến độ dưới 50% để cải thiện tỷ lệ hoàn thành.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}