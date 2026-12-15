import { useState } from "react";

export default function AdminAIChat({ chartData, chartType }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  function fakeAIAnalyze() {
    setLoading(true);

    setTimeout(() => {
      let response = "";

      if (chartType === "traffic") {
        const maxItem = chartData.reduce((max, item) =>
          item.visitors > max.visitors ? item : max
        );

        const total = chartData.reduce((sum, item) => sum + item.visitors, 0);

        response = `Tổng lượt truy cập tuần này là ${total}.
Ngày có traffic cao nhất là ${maxItem.name} với ${maxItem.visitors} visitors.
Xu hướng tăng mạnh vào cuối tuần, có thể do người dùng học nhiều hơn vào thứ 6 - CN.`;
      }

      if (chartType === "courseViews") {
        const topCourse = chartData.reduce((max, item) =>
          item.views > max.views ? item : max
        );

        const totalViews = chartData.reduce((sum, item) => sum + item.views, 0);

        response = `Tổng lượt xem khóa học là ${totalViews}.
Khóa ${topCourse.name} có lượt xem cao nhất với ${topCourse.views} views.
Có thể đây là khóa học được quan tâm nhiều nhất hiện tại.`;
      }

      if (chartType === "sales") {
        const topCourse = chartData.reduce((max, item) =>
          item.value > max.value ? item : max
        );

        const totalSales = chartData.reduce((sum, item) => sum + item.value, 0);

        response = `Tổng số lượt mua là ${totalSales}.
Khóa ${topCourse.name} bán tốt nhất với ${topCourse.value} lượt mua.
Doanh thu đang tập trung nhiều vào nhóm khóa học đứng đầu.`;
      }

      setMessages((prev) => [...prev, { role: "ai", text: response }]);

      setLoading(false);
    }, 700);
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-white font-semibold">AI Insights</h3>

        <button
          onClick={fakeAIAnalyze}
          className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-medium text-slate-900 hover:bg-amber-300"
        >
          Analyze Chart
        </button>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-sm text-slate-400">
            Ask AI to analyze this chart and provide insights.
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className="rounded-lg bg-slate-900/60 p-3 text-sm text-slate-200"
          >
            {msg.text}
          </div>
        ))}

        {loading && (
          <p className="text-xs text-slate-400">AI is analyzing data...</p>
        )}
      </div>
    </div>
  );
}