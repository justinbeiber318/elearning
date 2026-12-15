import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import AdminAIChat from "./AdminAIChat";
import { apiUrl } from "../../api";

export default function TrafficAnalytics() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrafficData = async () => {
      try {
        const res = await fetch(apiUrl("analytics/admin/activity"));
        const result = await res.json();

        if (result?.success) {
          setData(result.trafficData || []);
        }
      } catch (error) {
        console.error("Loi fetch traffic analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrafficData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Phân tích và báo cáo</p>
        <h1 className="text-3xl font-bold text-white">
          Phân tích lưu lượng truy cập
        </h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Tổng quan về lưu lượng truy cập trong tuần qua
          </h2>

          <div className="h-96">
            {loading ? (
              <div className="flex h-full items-center justify-center text-slate-400">
                Đang tải dữ liệu...
              </div>
            ) : data.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-400">
                Chưa có dữ liệu lưu lượng truy cập.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="visitors"
                    stroke="#fbbf24"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <AdminAIChat chartType="traffic" chartData={data} />
      </div>
    </div>
  );
}