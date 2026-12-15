import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "../../api";

export default function MentorRiskAlerts() {
  const [riskStudents, setRiskStudents] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRiskStudents = async () => {
      try {
        const [riskRes, historyRes] = await Promise.all([
          fetch(apiUrl("analytics/risk-students")),
          fetch(apiUrl("analytics/prediction-history?days=7")),
        ]);

        const riskData = await riskRes.json();
        const historyData = await historyRes.json();

        if (riskData?.success) {
          const students = riskData.students || riskData.data || [];

          const sorted = [...students].sort(
            (a, b) => Number(b.risk_score || 0) - Number(a.risk_score || 0),
          );

          setRiskStudents(sorted);
        }

        if (historyData?.success) {
          setHistory(historyData.history || historyData.data || []);
        }
      } catch (error) {
        console.error("Loi fetch risk students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRiskStudents();
  }, []);

  const summary = useMemo(() => {
    const high = riskStudents.filter((s) => s.risk === "Cao").length;
    const medium = riskStudents.filter((s) => s.risk === "Trung binh").length;
    const inactive = riskStudents.filter(
      (s) => Number(s.inactive_days) >= 5,
    ).length;

    const avgScore = riskStudents.length
      ? Math.round(
          riskStudents.reduce(
            (sum, item) => sum + Number(item.risk_score || 0),
            0,
          ) / riskStudents.length,
        )
      : 0;

    return { high, medium, inactive, avgScore };
  }, [riskStudents]);

  const latestHighRiskHistory = useMemo(() => {
    return history
      .filter((item) => Number(item.high_risk || 0) > 0 || item.risk_level === "Cao")
      .slice(0, 5);
  }, [history]);

  const getRiskBadgeClass = (risk) => {
    if (risk === "Cao") {
      return "border-red-400/30 bg-red-400/10 text-red-300";
    }

    if (risk === "Trung binh") {
      return "border-amber-400/30 bg-amber-400/10 text-amber-300";
    }

    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
  };

  const getInactiveText = (student) => {
    if (Number(student.inactive_days) >= 999) return "Chưa từng hoạt động";
    return `${student.inactive_days} ngày`;
  };

  const getAiProbability = (student) => {
    const raw =
      student.ai_probability_7d ??
      student.ml_probability_high_risk_7d ??
      student.probability_high_risk_7d ??
      student.probability ??
      null;

    if (raw === null || raw === undefined || raw === "") {
      return null;
    }

    let value = Number(raw);

    if (!Number.isFinite(value)) {
      return null;
    }

    if (value <= 1) {
      value = value * 100;
    }

    return Math.round(value);
  };

  const getAiText = (student) => {
    if (student.ai_prediction_7d) {
      return student.ai_prediction_7d;
    }

    const probability = getAiProbability(student);

    if (probability !== null) {
      return probability >= 60 ? "Có nguy cơ cao" : "Ít nguy cơ cao";
    }

    const raw =
      student.ml_prediction_high_risk_7d ??
      student.prediction_high_risk_7d ??
      student.prediction ??
      null;

    if (raw === null || raw === undefined || raw === "") {
      return "-";
    }

    if (typeof raw === "boolean") {
      return raw ? "Có nguy cơ cao" : "Ít nguy cơ cao";
    }

    if (typeof raw === "number") {
      return raw === 1 ? "Có nguy cơ cao" : "Ít nguy cơ cao";
    }

    const text = String(raw).toLowerCase();

    if (text.includes("cao") || text.includes("high") || text === "true") {
      return "Có nguy cơ cao";
    }

    return "Ít nguy cơ cao";
  };

  const getAiProbText = (student) => {
    const probability = getAiProbability(student);
    return probability === null ? "-" : `${probability}%`;
  };

  const getAiReasons = (student) => {
    if (Array.isArray(student.ai_reasons) && student.ai_reasons.length > 0) {
      return student.ai_reasons;
    }

    if (student.ai_reason_text) {
      return String(student.ai_reason_text)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }

    if (Array.isArray(student.reasons) && student.reasons.length > 0) {
      return student.reasons;
    }

    if (student.reasons_json) {
      try {
        const parsed = JSON.parse(student.reasons_json);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        return [String(student.reasons_json)];
      }
    }

    return [];
  };

  const getLearning7dText = (student) => {
    const minutes =
      student.learning_minutes_7d ??
      Math.round(Number(student.learning_time_7d || 0) / 60);

    return `${Number(minutes || 0)} phút`;
  };

  const StatCard = ({ title, value, tone = "default" }) => {
    const toneClass =
      tone === "danger"
        ? "border-red-400/20 bg-red-400/5"
        : tone === "warning"
          ? "border-amber-400/20 bg-amber-400/5"
          : tone === "info"
            ? "border-cyan-400/20 bg-cyan-400/5"
            : "border-white/10 bg-white/5";

    const valueClass =
      tone === "danger"
        ? "text-red-300"
        : tone === "warning"
          ? "text-amber-300"
          : tone === "info"
            ? "text-cyan-300"
            : "text-emerald-300";

    return (
      <div
        className={`rounded-3xl border p-5 shadow-[0_10px_40px_rgba(0,0,0,0.22)] ${toneClass}`}
      >
        <p className="text-sm text-white/60">{title}</p>
        <h3 className={`mt-3 text-3xl font-bold ${valueClass}`}>{value}</h3>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 xl:px-8">
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.30)] md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-red-300/90">
            Cảnh báo sớm để can thiệp rủi ro học viên
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
            AI Predict Dashboard cho mentor
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/65 md:text-base">
            Hệ thống kết hợp rule-based scoring và ML prediction để phát hiện
            học viên có nguy cơ giảm tương tác, bỏ học hoặc cần mentor can thiệp
            sớm.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Rủi ro cao" value={summary.high} tone="danger" />
          <StatCard
            title="Rủi ro trung bình"
            value={summary.medium}
            tone="warning"
          />
          <StatCard
            title="Không hoạt động gần đây"
            value={summary.inactive}
            tone="info"
          />
          <StatCard title="Điểm risk trung bình" value={summary.avgScore} />
        </div>

        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-4 shadow-[0_16px_60px_rgba(0,0,0,0.24)] md:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">
                Danh sách học viên cần can thiệp
              </h2>
              <p className="mt-1 text-sm text-white/55">
                Sắp xếp theo mức rủi ro từ cao xuống thấp
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
              Tổng học viên:{" "}
              <span className="font-semibold text-white">
                {riskStudents.length}
              </span>
            </div>
          </div>

          <div className="mt-6 hidden overflow-hidden rounded-2xl border border-white/10 2xl:block">
            <div className="w-full overflow-x-auto">
              <table className="min-w-[1480px] w-full text-left">
                <thead className="bg-white/5 text-sm text-white/70">
                  <tr>
                    <th className="px-5 py-4 font-medium">Học viên</th>
                    <th className="px-5 py-4 font-medium">Rủi ro</th>
                    <th className="px-5 py-4 font-medium">Score</th>
                    <th className="px-5 py-4 font-medium">Không hoạt động</th>
                    <th className="px-5 py-4 font-medium">Login 7d</th>
                    <th className="px-5 py-4 font-medium">Session 7d</th>
                    <th className="px-5 py-4 font-medium">Học 7d</th>
                    <th className="px-5 py-4 font-medium">AI 7 ngày tới</th>
                    <th className="px-5 py-4 font-medium">Xác suất</th>
                    <th className="px-5 py-4 font-medium">Lý do</th>
                    <th className="px-5 py-4 font-medium">Hành động</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr className="border-t border-white/10">
                      <td
                        colSpan="11"
                        className="px-6 py-8 text-center text-white/60"
                      >
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : riskStudents.length === 0 ? (
                    <tr className="border-t border-white/10">
                      <td
                        colSpan="11"
                        className="px-6 py-8 text-center text-white/60"
                      >
                        Chưa có dữ liệu risk.
                      </td>
                    </tr>
                  ) : (
                    riskStudents.map((student) => {
                      const reasons = getAiReasons(student);

                      return (
                        <tr
                          key={student.id}
                          className="border-t border-white/10 align-top"
                        >
                          <td className="min-w-[240px] px-5 py-4">
                            <p className="font-medium text-white">
                              {student.full_name}
                            </p>
                            <p className="mt-1 break-words text-sm text-white/45">
                              {student.email}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getRiskBadgeClass(
                                student.risk,
                              )}`}
                            >
                              {student.risk}
                            </span>
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap font-semibold">
                            {student.risk_score}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            {getInactiveText(student)}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            {student.login_7d}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            {student.session_7d}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            {getLearning7dText(student)}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="text-sm font-semibold text-cyan-300">
                              {getAiText(student)}
                            </span>
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="text-sm text-white/80">
                              {getAiProbText(student)}
                            </span>
                          </td>

                          <td className="min-w-[300px] max-w-[360px] px-5 py-4">
                            <div className="space-y-2">
                              {reasons.length > 0 ? (
                                reasons.slice(0, 4).map((reason, index) => (
                                  <div
                                    key={`${student.id}-reason-${index}`}
                                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm leading-6 text-white/75"
                                  >
                                    {reason}
                                  </div>
                                ))
                              ) : (
                                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm leading-6 text-white/45">
                                  -
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="min-w-[320px] max-w-[360px] px-5 py-4">
                            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm leading-6 text-amber-200">
                              {student.recommended_action}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 space-y-4 2xl:hidden">
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 text-center text-white/60">
                Đang tải dữ liệu...
              </div>
            ) : riskStudents.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 text-center text-white/60">
                Chưa có dữ liệu risk.
              </div>
            ) : (
              riskStudents.map((student) => {
                const reasons = getAiReasons(student);

                return (
                  <div
                    key={student.id}
                    className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_12px_40px_rgba(0,0,0,0.20)]"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-lg font-semibold">
                          {student.full_name}
                        </p>
                        <p className="mt-1 break-words text-sm text-white/45">
                          {student.email}
                        </p>
                      </div>

                      <div
                        className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold ${getRiskBadgeClass(
                          student.risk,
                        )}`}
                      >
                        {student.risk}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-white/50">Score</p>
                        <p className="mt-1 font-semibold text-white">
                          {student.risk_score}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-white/50">Không hoạt động</p>
                        <p className="mt-1 font-semibold text-white">
                          {getInactiveText(student)}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-white/50">Login 7d</p>
                        <p className="mt-1 font-semibold text-white">
                          {student.login_7d}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                        <p className="text-white/50">Session 7d</p>
                        <p className="mt-1 font-semibold text-white">
                          {student.session_7d}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                        <p className="text-sm text-white/55">AI 7 ngày tới</p>
                        <p className="mt-1 font-semibold text-cyan-300">
                          {getAiText(student)}
                        </p>
                        <p className="mt-1 text-sm text-white/60">
                          Xác suất: {getAiProbText(student)}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
                        <p className="text-sm text-white/55">
                          Hành động đề xuất
                        </p>
                        <p className="mt-1 text-sm leading-6 text-amber-200">
                          {student.recommended_action}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-sm font-medium text-white/70">
                        Lý do AI predict
                      </p>

                      <div className="space-y-2">
                        {reasons.length > 0 ? (
                          reasons.slice(0, 4).map((reason, index) => (
                            <div
                              key={`${student.id}-mobile-reason-${index}`}
                              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-white/75"
                            >
                              {reason}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-white/45">
                            -
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="min-w-0 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_16px_60px_rgba(0,0,0,0.24)]">
            <h3 className="text-xl font-semibold">Tiêu chí đánh giá rủi ro</h3>

            <div className="mt-5 space-y-3 text-white/75">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 leading-7 break-words">
                Inactive days được tính từ hoạt động gần nhất: login, session
                hoặc nộp bài
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 leading-7 break-words">
                Tính riêng login 7 ngày, session 7 ngày và learning time 7 ngày
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 leading-7 break-words">
                Nếu bài failed nhiều hơn passed, risk score sẽ tăng thêm
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 leading-7 break-words">
                ML model dự đoán nguy cơ học viên rơi vào trạng thái risk cao
                trong 7 ngày tới
              </div>
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_16px_60px_rgba(0,0,0,0.24)]">
            <h3 className="text-xl font-semibold">
              Snapshot rủi ro 7 ngày gần nhất
            </h3>

            <div className="mt-5 space-y-3 text-white/75">
              {loading ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  Đang tải history...
                </div>
              ) : latestHighRiskHistory.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  Chưa có snapshot rủi ro cao trong 7 ngày gần đây.
                </div>
              ) : (
                latestHighRiskHistory.map((item, index) => (
                  <div
                    key={`${item.prediction_date}-${index}`}
                    className="min-w-0 rounded-2xl border border-red-400/20 bg-red-400/5 px-4 py-3"
                  >
                    <p className="font-medium text-red-300 break-words">
                      {item.full_name
                        ? `${item.full_name} · score ${item.risk_score}`
                        : `${item.name || item.prediction_date} · ${
                            item.high_risk
                          } học viên risk cao`}
                    </p>

                    <p className="mt-1 text-sm text-white/65">
                      {new Date(item.prediction_date || item.date).toLocaleDateString(
                        "vi-VN",
                      )}
                    </p>

                    <p className="mt-1 text-sm leading-7 text-white/65 break-words whitespace-normal">
                      {item.recommended_action ||
                        `Trung bình risk score: ${item.avg_risk_score || 0}`}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}