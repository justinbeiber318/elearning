import { motion, animate } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  MessageSquareMore,
  TrendingUp,
} from "lucide-react";
import { apiUrl } from "../../api";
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
  PieChart,
  Pie,
  Cell,
} from "recharts";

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

const completionTrend = [
  { week: "W1", completion: 52, engagement: 61 },
  { week: "W2", completion: 58, engagement: 66 },
  { week: "W3", completion: 63, engagement: 70 },
  { week: "W4", completion: 68, engagement: 73 },
  { week: "W5", completion: 72, engagement: 79 },
  { week: "W6", completion: 76, engagement: 82 },
];

const progressDistribution = [
  { range: "0-30%", students: 8 },
  { range: "31-70%", students: 24 },
  { range: "71-100%", students: 16 },
];

const coursePerformance = [
  { course: "React", completed: 78 },
  { course: "JS Adv", completed: 66 },
  { course: "Python", completed: 59 },
  { course: "UI UX", completed: 72 },
];

const pieColors = ["#34d399", "#fbbf24", "#f87171"];

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  color: "#fff",
};

function AnimatedPercent({ value, duration = 1.6 }) {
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

  return <span>{display}%</span>;
}

function StatCard({ title, value, icon, color, glowClass, delay }) {
  const Icon = icon;

  return (
    <motion.div
      initial="hidden"
      animate="show"
      custom={delay}
      variants={fadeUp}
      whileHover={{ y: -6, scale: 1.01 }}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl ${glowClass}`}
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/5 blur-2xl" />
      <div className="relative z-10 flex items-center justify-between">
        <p className="text-sm text-white/60">{title}</p>
        <div className={`rounded-xl border p-2 ${color.wrapper}`}>
          <Icon className={color.icon} size={20} />
        </div>
      </div>

      <h3 className={`relative z-10 mt-3 text-3xl font-bold ${color.text}`}>
        <AnimatedPercent value={value} />
      </h3>
    </motion.div>
  );
}

function ChartCard({ title, icon, iconClass, glowClass, children, delay }) {
  const Icon = icon;

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      custom={delay}
      variants={fadeUp}
      whileHover={{ y: -4 }}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl ${glowClass}`}
    >
      <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-white/5 blur-3xl" />
      <div className="relative z-10 mb-2 flex items-center gap-2">
        <div className={`rounded-xl border p-2 ${iconClass}`}>
          <Icon size={20} />
        </div>
        <h2 className="text-2xl font-semibold">{title}</h2>
      </div>

      <div className="relative z-10 mt-6 h-[320px]">{children}</div>
    </motion.div>
  );
}

export default function MentorAnalytics() {
  const [riskDistribution, setRiskDistribution] = useState([]);
  const [loadingRisk, setLoadingRisk] = useState(true);

  useEffect(() => {
    const fetchRiskSummary = async () => {
      try {
        const res = await fetch(apiUrl("analytics/risk-summary"));
        const data = await res.json();

        if (data?.success) {
          setRiskDistribution(data.riskDistribution || []);
        }
      } catch (error) {
        console.error("Loi fetch risk summary:", error);
      } finally {
        setLoadingRisk(false);
      }
    };

    fetchRiskSummary();
  }, []);

  const riskStats = useMemo(() => {
    const total = riskDistribution.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );

    const low =
      riskDistribution.find((item) => item.name === "Risk thap")?.value || 0;
    const medium =
      riskDistribution.find((item) => item.name === "Risk trung binh")?.value || 0;
    const high =
      riskDistribution.find((item) => item.name === "Risk cao")?.value || 0;

    const safePercent = total ? Math.round((Number(low) / total) * 100) : 0;
    const mediumPercent = total ? Math.round((Number(medium) / total) * 100) : 0;
    const highPercent = total ? Math.round((Number(high) / total) * 100) : 0;

    return {
      total,
      low,
      medium,
      high,
      safePercent,
      mediumPercent,
      highPercent,
    };
  }, [riskDistribution]);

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
        <h1 className="text-3xl font-bold">Phân tích giảng viên</h1>
        <p className="mt-2 text-white/60">
          Theo dõi hiệu quả hướng dẫn, tỷ lệ hoàn thành và mức độ tương tác của học viên.
        </p>
      </motion.div>

      <div className="relative z-10 grid gap-6 md:grid-cols-3">
        <StatCard
          title="Nhóm an toàn"
          value={riskStats.safePercent}
          icon={TrendingUp}
          delay={0.05}
          glowClass="shadow-[0_0_0_1px_rgba(34,211,238,0.06),0_18px_50px_rgba(34,211,238,0.08)]"
          color={{
            wrapper: "border-cyan-400/20 bg-cyan-400/10",
            icon: "text-cyan-300",
            text: "text-cyan-300",
          }}
        />

        <StatCard
          title="Nhóm rủi ro trung bình"
          value={riskStats.mediumPercent}
          icon={CalendarCheck}
          delay={0.1}
          glowClass="shadow-[0_0_0_1px_rgba(245,158,11,0.06),0_18px_50px_rgba(245,158,11,0.08)]"
          color={{
            wrapper: "border-amber-400/20 bg-amber-400/10",
            icon: "text-amber-300",
            text: "text-amber-300",
          }}
        />

        <StatCard
          title="Nhóm rủi ro cao"
          value={riskStats.highPercent}
          icon={MessageSquareMore}
          delay={0.15}
          glowClass="shadow-[0_0_0_1px_rgba(52,211,153,0.06),0_18px_50px_rgba(52,211,153,0.08)]"
          color={{
            wrapper: "border-emerald-400/20 bg-emerald-400/10",
            icon: "text-emerald-300",
            text: "text-emerald-300",
          }}
        />
      </div>

      <div className="relative z-10 grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Xu hướng hoàn thành và tương tác"
          icon={Activity}
          delay={0.05}
          glowClass="shadow-[0_0_0_1px_rgba(34,211,238,0.05),0_24px_70px_rgba(34,211,238,0.08)]"
          iconClass="border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={completionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="week" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="completion"
                stroke="#22d3ee"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Hoàn thành"
              />
              <Line
                type="monotone"
                dataKey="engagement"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Tương tác"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Phân bố tiến độ học viên"
          icon={BookOpen}
          delay={0.1}
          glowClass="shadow-[0_0_0_1px_rgba(56,189,248,0.05),0_24px_70px_rgba(56,189,248,0.08)]"
          iconClass="border-sky-400/20 bg-sky-400/10 text-sky-300"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progressDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="range" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="students"
                fill="#38bdf8"
                radius={[8, 8, 0, 0]}
                name="Học viên"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="relative z-10 grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Phân loại mức độ rủi ro"
          icon={AlertTriangle}
          delay={0.15}
          glowClass="shadow-[0_0_0_1px_rgba(248,113,113,0.05),0_24px_70px_rgba(248,113,113,0.08)]"
          iconClass="border-red-400/20 bg-red-400/10 text-red-300"
        >
          {loadingRisk ? (
            <div className="flex h-full items-center justify-center text-white/60">
              Đang tải dữ liệu risk...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  label
                >
                  {riskDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Hiệu suất theo khóa học"
          icon={TrendingUp}
          delay={0.2}
          glowClass="shadow-[0_0_0_1px_rgba(167,139,250,0.05),0_24px_70px_rgba(167,139,250,0.08)]"
          iconClass="border-violet-400/20 bg-violet-400/10 text-violet-300"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={coursePerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis type="number" stroke="rgba(255,255,255,0.5)" />
              <YAxis
                dataKey="course"
                type="category"
                stroke="rgba(255,255,255,0.5)"
                width={70}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="completed"
                fill="#a78bfa"
                radius={[0, 8, 8, 0]}
                name="Hoàn thành %"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="relative z-10 grid gap-6 xl:grid-cols-2">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.25}
          variants={fadeUp}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(248,113,113,0.06)]"
        >
          <div className="absolute -right-10 top-0 h-32 w-32 rounded-full bg-red-400/10 blur-3xl" />
          <h2 className="relative z-10 text-2xl font-semibold">Điểm cần chú ý</h2>
          <div className="relative z-10 mt-5 space-y-4">
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3"
            >
              {riskStats.high} học viên đang ở nhóm rủi ro cao
            </motion.div>
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3"
            >
              {riskStats.medium} học viên cần được theo dõi thêm
            </motion.div>
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3"
            >
              {riskStats.low} học viên hiện đang ở mức an toàn
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.3}
          variants={fadeUp}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_24px_70px_rgba(34,211,238,0.06)]"
        >
          <div className="absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />
          <h2 className="relative z-10 text-2xl font-semibold">Gợi ý hành động</h2>
          <div className="relative z-10 mt-5 space-y-4">
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            >
              Ưu tiên mentoring 1:1 cho nhóm risk cao
            </motion.div>
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            >
              Tăng nhắc nhở cho nhóm risk trung bình
            </motion.div>
            <motion.div
              whileHover={{ x: 6 }}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            >
              Tiếp tục duy trì nhóm học viên an toàn
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}