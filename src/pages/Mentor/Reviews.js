import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FilePenLine,
  Clock3,
  CheckCircle2,
  BookOpen,
  ArrowUpRight,
  MessageSquareMore,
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

export default function MentorReviews() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const mentorId = user?.id;

  useEffect(() => {
    const fetchReviews = async () => {
      if (!mentorId) {
        setError("Vui lòng đăng nhập bằng tài khoản mentor.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(apiUrl(`assignments/mentor/${mentorId}/submissions`));
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Không thể tải bài nộp.");
        setReviews(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        console.error("Lỗi tải bài nộp cần chấm:", fetchError);
        setError(fetchError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [mentorId]);

  const pending = reviews.filter((item) => item.status !== "graded").length;
  const reviewed = reviews.filter((item) => item.status === "graded").length;

  const submitGrade = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(apiUrl(`assignments/${selectedReview.id}/grade`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: Number(score), feedback, gradedById: mentorId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không thể lưu đánh giá.");
      setReviews((current) =>
        current.map((item) => (item.id === selectedReview.id ? { ...item, ...data.submission } : item))
      );
      setSelectedReview(null);
      setScore("");
      setFeedback("");
    } catch (submitError) {
      console.error("Lỗi chấm bài:", submitError);
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-amber-300">
          theo dõi và hỗ trợ học viên
        </p>
        <h1 className="mt-2 text-3xl font-bold">Chấm và phản hồi bài tập</h1>
        <p className="mt-2 text-white/60">
          Theo dõi bài tập cần chấm, trạng thái phản hồi và tiến độ hỗ trợ học viên.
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
            <p className="text-sm text-white/60">Tổng bài tập</p>
            <BookOpen className="text-cyan-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-cyan-300">{reviews.length}</h3>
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
            <p className="text-sm text-white/60">Chờ chấm</p>
            <Clock3 className="text-amber-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-amber-300">{pending}</h3>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          custom={0.15}
          variants={fadeUp}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Đã phản hồi</p>
            <CheckCircle2 className="text-emerald-300" size={20} />
          </div>
          <h3 className="mt-4 text-3xl font-bold text-emerald-300">{reviewed}</h3>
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
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilePenLine className="text-amber-300" size={20} />
            <h2 className="text-2xl font-semibold">Danh sách bài tập</h2>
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
                <th className="px-6 py-4">Học viên</th>
                <th className="px-6 py-4">Bài tập</th>
                <th className="px-6 py-4">Khóa học</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="px-6 py-6 text-white/60" colSpan={5}>Đang tải bài nộp...</td></tr>
              ) : reviews.length === 0 ? (
                <tr><td className="px-6 py-6 text-white/60" colSpan={5}>Chưa có bài nộp cần phản hồi.</td></tr>
              ) : reviews.map((item, index) => (
                <motion.tr
                  key={item.id}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  custom={0.05 * index}
                  variants={fadeUp}
                  className="border-t border-white/10"
                >
                  <td className="px-6 py-4">{item.full_name}</td>
                  <td className="px-6 py-4">{item.assignment_title}</td>
                  <td className="px-6 py-4">{item.course_title}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.status !== "graded"
                          ? "bg-amber-400/15 text-amber-300"
                          : "bg-emerald-400/15 text-emerald-300"
                      }`}
                    >
                      {item.status === "graded" ? "Đã phản hồi" : "Chờ chấm"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        setSelectedReview(item);
                        setScore(item.score ?? "");
                        setFeedback(item.feedback ?? "");
                      }}
                      className="inline-flex items-center gap-2 text-amber-400 hover:underline"
                    >
                      {item.status === "graded" ? "Xem / sửa" : "Mở bài tập"}
                      <ArrowUpRight size={15} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}

        {selectedReview && (
          <form onSubmit={submitGrade} className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-[#0b1220]/70 p-5">
            <div>
              <h3 className="font-semibold">{selectedReview.assignment_title} · {selectedReview.full_name}</h3>
              <p className="mt-1 text-sm text-white/60">{selectedReview.course_title}</p>
              {selectedReview.submitted_file_url && (
                <a
                  className="mt-2 inline-block text-sm text-cyan-300 underline"
                  href={selectedReview.submitted_file_url.startsWith("http")
                    ? selectedReview.submitted_file_url
                    : `${apiUrl("").replace(/\/api\/?$/, "")}${selectedReview.submitted_file_url}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Mở tệp bài nộp
                </a>
              )}
              {selectedReview.submitted_code && (
                <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-black/30 p-3 text-sm text-slate-200">
                  {selectedReview.submitted_code}
                </pre>
              )}
            </div>
            <label className="grid gap-2 text-sm text-white/70">
              Điểm (tối đa {selectedReview.max_score})
              <input
                type="number"
                min="0"
                max={selectedReview.max_score}
                required
                value={score}
                onChange={(event) => setScore(event.target.value)}
                className="rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2 text-white"
              />
            </label>
            <label className="grid gap-2 text-sm text-white/70">
              Nhận xét và hướng cải thiện
              <textarea
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                rows={4}
                className="rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2 text-white"
              />
            </label>
            <div className="flex gap-3">
              <button disabled={saving} className="rounded-xl bg-amber-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">
                {saving ? "Đang lưu..." : "Lưu phản hồi"}
              </button>
              <button type="button" onClick={() => setSelectedReview(null)} className="rounded-xl border border-white/10 px-4 py-2 text-white/70">
                Đóng
              </button>
            </div>
          </form>
        )}
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        custom={0.28}
        variants={fadeUp}
        className="relative z-10 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2">
          <MessageSquareMore className="text-cyan-300" size={20} />
          <h3 className="text-xl font-semibold">Gợi ý quy trình phản hồi</h3>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Đọc nhanh rubric và tiêu chí bài tập
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Nhận xét theo điểm mạnh và lỗi cần sửa
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
            Gợi ý bước tiếp theo cho học viên
          </div>
        </div>
      </motion.div>
    </div>
  );
}