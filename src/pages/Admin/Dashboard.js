import { motion, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  BookOpen,
  Users,
  GraduationCap,
  DollarSign,
  Activity,
  BarChart3,
  CircleCheckBig,
  UserPlus,
  Headset,
  ArrowUpRight,
} from "lucide-react";
import AdminAIChat from "./AdminAIChat";

const courseViewsData = [
  { name: "React", views: 1240 },
  { name: "JavaScript", views: 980 },
  { name: "UI/UX", views: 860 },
  { name: "NodeJS", views: 720 },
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

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  color: "#fff",
};

function AnimatedNumber({ value, money = false, duration = 1.6 }) {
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

  if (money) {
    return <span>${display.toLocaleString()}</span>;
  }

  return <span>{display.toLocaleString()}</span>;
}

function StatCard({ item, delay }) {
  const Icon = item.icon;

  const colorMap = {
    cyan: {
      wrapper: "border-cyan-400/20 bg-cyan-400/10",
      icon: "text-cyan-300",
      text: "text-cyan-300",
      glow: "bg-cyan-400/10",
      shadow: "shadow-[0_20px_60px_rgba(34,211,238,0.08)]",
    },
    amber: {
      wrapper: "border-amber-400/20 bg-amber-400/10",
      icon: "text-amber-300",
      text: "text-amber-300",
      glow: "bg-amber-400/10",
      shadow: "shadow-[0_20px_60px_rgba(245,158,11,0.08)]",
    },
    emerald: {
      wrapper: "border-emerald-400/20 bg-emerald-400/10",
      icon: "text-emerald-300",
      text: "text-emerald-300",
      glow: "bg-emerald-400/10",
      shadow: "shadow-[0_20px_60px_rgba(52,211,153,0.08)]",
    },
    violet: {
      wrapper: "border-violet-400/20 bg-violet-400/10",
      icon: "text-violet-300",
      text: "text-violet-300",
      glow: "bg-violet-400/10",
      shadow: "shadow-[0_20px_60px_rgba(167,139,250,0.08)]",
    },
  };

  const c = colorMap[item.color];

  return (
    <motion.div
      initial="hidden"
      animate="show"
      custom={delay}
      variants={fadeUp}
      whileHover={{ y: -6, scale: 1.01 }}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl ${c.shadow}`}
    >
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl ${c.glow}`} />
      <div className="relative z-10 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{item.title}</p>
        <div className={`rounded-xl border p-2 ${c.wrapper}`}>
          <Icon className={c.icon} size={20} />
        </div>
      </div>
      <h3 className={`relative z-10 mt-4 text-4xl font-bold tracking-tight ${c.text}`}>
        <AnimatedNumber value={item.value} money={item.money} />
      </h3>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [trafficData, setTrafficData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingTraffic, setLoadingTraffic] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);

  useEffect(() => {
    const fetchAdminAnalytics = async () => {
      try {
        const [activityRes, recentRes] = await Promise.all([
          fetch("http://localhost:5000/api/analytics/admin/activity"),
          fetch("http://localhost:5000/api/analytics/admin/recent-activities"),
        ]);

        const activityData = await activityRes.json();
        const recentData = await recentRes.json();

        if (activityData?.success) {
          setTrafficData(activityData.trafficData || []);
        }

        if (recentData?.success) {
          setActivities(recentData.activities || []);
        }
      } catch (error) {
        console.error("Loi fetch admin analytics:", error);
      } finally {
        setLoadingTraffic(false);
        setLoadingActivities(false);
      }
    };

    fetchAdminAnalytics();
  }, []);

  const stats = useMemo(() => {
    const totalVisitors = trafficData.reduce(
      (sum, item) => sum + Number(item.visitors || 0),
      0
    );

    const activeToday =
      trafficData.length > 0
        ? Number(trafficData[trafficData.length - 1]?.visitors || 0)
        : 0;

    return [
      { title: "Lượt truy cập tuần", value: totalVisitors, icon: Activity, color: "cyan" },
      { title: "Hoạt động hôm nay", value: activeToday, icon: Users, color: "amber" },
      { title: "Sự kiện gần đây", value: activities.length, icon: GraduationCap, color: "emerald" },
      { title: "Doanh thu", value: 12400, icon: DollarSign, color: "violet", money: true },
    ];
  }, [trafficData, activities]);

  return (
    <div className="relative overflow-hidden space-y-10 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-400/10 blur-3xl" />

      <motion.section
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-8"
      >
        <div className="absolute -left-16 top-0 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-slate-400">
              Trung tâm điều khiển
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
              Trang chủ cho quản trị viên
            </h1>
            <p className="mt-4 max-w-2xl text-slate-400">
              Quản lý khóa học, giảng viên, học viên và phân tích hiệu suất toàn nền tảng.
            </p>
          </div>

          <div className="inline-flex h-fit rounded-2xl border border-amber-400/20 bg-amber-400/10 px-5 py-3 text-sm text-amber-300">
            Trạng thái:
            <span className="ml-2 font-medium text-amber-400">Đang hoạt động</span>
          </div>
        </div>
      </motion.section>

      <section className="relative z-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <StatCard key={item.title} item={item} delay={0.05 * (index + 1)} />
        ))}
      </section>

      <section className="relative z-10 grid gap-6 xl:grid-cols-2">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.05}
          variants={fadeUp}
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(34,211,238,0.05)]"
        >
          <div className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative z-10 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="text-cyan-300" size={20} />
              <h2 className="text-2xl font-semibold text-white">
                Tổng quan lưu lượng truy cập
              </h2>
            </div>
            <span className="text-sm text-slate-400">7 ngày gần nhất</span>
          </div>

          <div className="relative z-10 h-80">
            {loadingTraffic ? (
              <div className="flex h-full items-center justify-center text-slate-400">
                Đang tải dữ liệu...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="visitors"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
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
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(245,158,11,0.05)]"
        >
          <div className="absolute -right-10 top-0 h-32 w-32 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative z-10 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="text-amber-300" size={20} />
              <h2 className="text-2xl font-semibold text-white">
                Số liệu xem khóa học
              </h2>
            </div>
            <span className="text-sm text-slate-400">Khóa học hàng đầu</span>
          </div>

          <div className="relative z-10 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseViewsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="views" fill="#fbbf24" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.15}
          variants={fadeUp}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-violet-400/10 blur-3xl" />
          <div className="relative z-10 mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-white">Tổng quan nền tảng</h2>
            <span className="text-sm text-slate-400">Tuần này</span>
          </div>

          <div className="relative z-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <CircleCheckBig size={16} className="text-emerald-300" />
                <p className="text-sm">Tương tác gần đây</p>
              </div>
              <h3 className="mt-3 text-3xl font-bold text-white">{activities.length}</h3>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <UserPlus size={16} className="text-cyan-300" />
                <p className="text-sm">Lượt truy cập tuần</p>
              </div>
              <h3 className="mt-3 text-3xl font-bold text-white">
                {trafficData.reduce((sum, item) => sum + Number(item.visitors || 0), 0)}
              </h3>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Users size={16} className="text-amber-300" />
                <p className="text-sm">Ngày cao nhất</p>
              </div>
              <h3 className="mt-3 text-3xl font-bold text-white">
                {trafficData.length
                  ? Math.max(...trafficData.map((item) => Number(item.visitors || 0)))
                  : 0}
              </h3>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0f172a]/80 p-5">
              <div className="flex items-center gap-2 text-slate-400">
                <Headset size={16} className="text-violet-300" />
                <p className="text-sm">Yêu cầu hỗ trợ</p>
              </div>
              <h3 className="mt-3 text-3xl font-bold text-white">12</h3>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.2}
          variants={fadeUp}
        >
          <AdminAIChat chartType="traffic" chartData={trafficData} />
        </motion.div>
      </section>

      <motion.section
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.25}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative z-10 mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Hoạt động gần đây</h2>
          <span className="text-sm text-slate-400">Trực tiếp</span>
        </div>

        <ul className="relative z-10 space-y-4">
          {loadingActivities ? (
            <li className="rounded-xl border border-white/10 bg-[#0f172a]/80 px-4 py-4 text-sm text-slate-300">
              Đang tải hoạt động...
            </li>
          ) : activities.length === 0 ? (
            <li className="rounded-xl border border-white/10 bg-[#0f172a]/80 px-4 py-4 text-sm text-slate-300">
              Chưa có dữ liệu hoạt động.
            </li>
          ) : (
            activities.map((item, index) => (
              <motion.li
                key={`${item.type}-${item.created_at}-${index}`}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={0.04 * index}
                variants={fadeUp}
                whileHover={{ x: 6 }}
                className="rounded-xl border border-white/10 bg-[#0f172a]/80 px-4 py-4 text-sm text-slate-300"
              >
                <p>{item.text}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {item.created_at
                    ? new Date(item.created_at).toLocaleString("vi-VN")
                    : ""}
                </p>
              </motion.li>
            ))
          )}
        </ul>
      </motion.section>

      <motion.section
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.3}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-cyan-400/10 via-blue-500/10 to-amber-400/10 p-6 backdrop-blur-xl"
      >
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
              admin insight
            </p>
            <h3 className="mt-2 text-2xl font-bold">
              Dữ liệu biểu đồ đang lấy từ activity thật của hệ thống
            </h3>
            <p className="mt-2 max-w-2xl text-white/65">
              Phần traffic chart dùng dữ liệu login theo ngày, còn danh sách hoạt động gần
              đây đang lấy từ login logs và lesson sessions.
            </p>
          </div>

          <button className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-semibold text-slate-900 transition hover:scale-[1.03]">
            Xem chi tiết
            <ArrowUpRight size={18} />
          </button>
        </div>
      </motion.section>
    </div>
  );
}