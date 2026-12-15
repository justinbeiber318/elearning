import { Link } from 'react-router-dom';
import { BookOpen, Clock3, PlayCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import Card from '../common/ui/Card';
import ProgressBar from '../common/ui/ProgressBar';
import Button from '../common/ui/Button';

export default function StudentCourseCard({ course }) {
  if (!course) return null;

  const percent = Math.min(Math.max(course.progress ?? 0, 0), 100);
  const lessons = course.lessons ?? 0;
  const totalLessons = course.totalLessons ?? 0;
  const instructor = course.instructor || 'Chưa rõ giảng viên';
  const duration = course.duration || '8h 30m';
  const level = course.level || 'Cơ bản';

  const statusLabel = percent >= 100 ? 'Hoàn thành' : percent > 0 ? 'Đang học' : 'Chưa bắt đầu';

  const statusStyle =
    percent >= 100
      ? 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20'
      : percent > 0
        ? 'bg-amber-400/10 text-amber-300 border-amber-400/20'
        : 'bg-slate-400/10 text-slate-300 border-white/10';

  const lessonsLeft = totalLessons > 0 ? Math.max(totalLessons - lessons, 0) : 0;
  const slug = course.slug || course.id;

  return (
    <Card className="group overflow-hidden border border-white/10 bg-white/5 p-0 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-amber-400/20 hover:shadow-2xl hover:shadow-amber-400/5">
      <div className="relative">
        <div className="h-40 bg-gradient-to-br from-amber-400/20 via-slate-800 to-slate-950" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_35%)]" />

        <div className="absolute left-4 top-4">
          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusStyle}`}>
            {statusLabel}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4">
          <p className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-300">{level}</p>
          <h3 className="line-clamp-2 text-xl font-semibold text-white">{course.title || 'Chưa có tiêu đề'}</h3>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
          <span className="inline-flex items-center gap-2">
            <BookOpen size={16} />
            {lessons}/{totalLessons} bài học
          </span>

          <span className="inline-flex items-center gap-2">
            <Clock3 size={16} />
            {duration}
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-slate-400">Tiến độ</span>
            <span className="text-sm font-semibold text-white">{percent}%</span>
          </div>

          <ProgressBar value={percent} />

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Giảng viên: {instructor}</span>

            {percent >= 100 ? (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <CheckCircle2 size={14} />
                Hoàn thành
              </span>
            ) : (
              <span>{lessonsLeft} bài học còn lại</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button as={Link} to={`/courses/${slug}`} variant="outline" className="flex-1 rounded-xl py-3">
            Xem chi tiết
          </Button>

          <Button as={Link} to={`/student/learn/${course.id}`} variant="primary" className="flex-1 rounded-xl py-3 text-slate-950">
            <PlayCircle size={18} />
            {percent >= 100 ? 'Ôn tập' : 'Tiếp tục'}
          </Button>
        </div>

        <Link
          to={`/student/learn/${course.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-400 transition hover:text-amber-300"
        >
          Đi tới khóa học
          <ArrowRight size={16} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
    </Card>
  );
}

