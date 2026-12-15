import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
} from "recharts";
import AdminAIChat from "./AdminAIChat";

const data = [
  { name: "React", value: 240 },
  { name: "JavaScript", value: 180 },
  { name: "UI/UX", value: 120 },
  { name: "NodeJS", value: 90 },
];

const COLORS = ["#fbbf24", "#38bdf8", "#a78bfa", "#34d399"];

export default function CourseSalesAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Phân tích và Báo cáo</p>
        <h1 className="text-3xl font-bold text-white">Số liệu Bán khóa học</h1>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          giá trị bán hàng theo khóa học
        </h2>

        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                outerRadius={140}
                label
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <AdminAIChat chartType="sales" chartData={data} />
      </div>
    </div>
  );
}