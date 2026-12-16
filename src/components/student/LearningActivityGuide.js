import { Link } from "react-router-dom";

const activityParts = [
  { key: "objective", label: "Mục tiêu hoạt động", color: "text-amber-300" },
  { key: "materials", label: "Học liệu", color: "text-sky-300" },
  { key: "task", label: "Nhiệm vụ học tập", color: "text-violet-300" },
  { key: "product", label: "Sản phẩm người học", color: "text-emerald-300" },
  { key: "interaction", label: "Tương tác", color: "text-cyan-300" },
  { key: "assessment", label: "Phản hồi & đánh giá", color: "text-rose-300" },
];

export default function LearningActivityGuide({
  objective,
  task,
  hasVideo,
  hasPractice,
  isSignedIn,
}) {
  const content = {
    objective:
      objective ||
      "Nắm được kiến thức trọng tâm của bài và vận dụng vào sản phẩm thực hành.",
    materials: hasVideo
      ? "Xem video bài học, đọc nội dung và ví dụ được trình bày bên dưới."
      : "Đọc nội dung bài học, ví dụ và học liệu được trình bày bên dưới.",
    task: task || "Ôn lại nội dung chính và hoàn thành phần thực hành của bài học.",
    product: hasPractice
      ? "Đoạn mã đã hoàn thiện, kết quả kiểm tra và ghi chú ngắn về cách giải."
      : "Bài làm hoặc ghi chú thể hiện cách vận dụng kiến thức vào nhiệm vụ.",
    interaction:
      "Trao đổi câu hỏi với mentor và học viên khác trong diễn đàn của khóa học.",
    assessment:
      "Công cụ trả phản hồi đạt/chưa đạt; mentor nhận xét cấu trúc, mức độ đúng yêu cầu và cách trình bày sản phẩm.",
  };

  return (
    <section className="mt-6 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/10 via-white/[0.03] to-sky-400/5 p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
          Thiết kế hoạt động học tập
        </p>
        <h3 className="mt-2 text-xl font-bold text-white">
          {hasPractice ? "Học liệu → thực hành → nhận phản hồi" : "Học liệu → nhiệm vụ → đánh giá"}
        </h3>
        {!isSignedIn && (
          <p className="mt-2 text-sm text-slate-400">
            Đăng nhập để lưu bài thực hành, tham gia thảo luận và theo dõi tiến độ.
          </p>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {activityParts.map((part, index) => (
          <article
            key={part.key}
            className="rounded-xl border border-white/10 bg-[#020617]/70 p-4"
          >
            <p className={`text-xs font-semibold uppercase tracking-wide ${part.color}`}>
              {String(index + 1).padStart(2, "0")} · {part.label}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-200">
              {content[part.key]}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-5 text-slate-400">
        Phạm vi thử nghiệm: bộ kiểm tra hiện đối chiếu từ khóa trong mã, chưa thực thi mã nguồn
        thật. Kết quả được lưu khi người học đã đăng nhập.
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to="/student/forum"
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-300/50"
        >
          Trao đổi trên diễn đàn
        </Link>
        <Link
          to="/student/assignments"
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-amber-300/50"
        >
          Xem bài nộp và phản hồi
        </Link>
        <Link
          to="/student/progress"
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-emerald-300/50"
        >
          Theo dõi tiến độ
        </Link>
      </div>
    </section>
  );
}
