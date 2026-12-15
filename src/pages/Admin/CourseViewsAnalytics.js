  import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
  } from "recharts";
  import AdminAIChat from "./AdminAIChat";

  const data = [
    { name: "React", views: 1240 },
    { name: "JavaScript", views: 980 },
    { name: "UI/UX", views: 860 },
    { name: "NodeJS", views: 720 },
  ];

  export default function CourseViewsAnalytics() {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm text-slate-400">Phân tích và đánh giá</p>
          <h1 className="text-3xl font-bold text-white">Số liệu Xem khóa học</h1>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Các khóa học được xem nhiều nhất
          </h2>

          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="views" fill="#fbbf24" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <AdminAIChat chartType="courseViews" chartData={data} />
        </div>
      </div>
    );
  }