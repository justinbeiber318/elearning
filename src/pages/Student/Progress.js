import { useEffect, useState } from 'react';
import { apiUrl } from '../../api';

export default function Progress() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user?.id) {
      setError('Vui lòng đăng nhập để xem tiến độ.');
      setLoading(false);
      return;
    }
    fetch(apiUrl(`courses/student/${user.id}/progress`))
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => setCourses(Array.isArray(data.courses) ? data.courses : []))
      .catch((fetchError) => {
        console.error('Loi tai tien do:', fetchError);
        setError('Không thể tải tiến độ. Vui lòng thử lại sau.');
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-slate-400">Tiến độ học tập</p>
        <h1 className="text-4xl font-bold text-white">Tiến độ của tôi</h1>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-400">Dang tai tien do...</div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-400/5 p-6 text-rose-200">{error}</div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-400">Chua co khoa hoc dang hoc.</div>
      ) : (
      <div className="space-y-6">
        {courses.map((course) => (
          <div key={course.id} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex justify-between text-white font-semibold">
              <span>{course.title}</span>
              <span>{course.progress}%</span>
            </div>

            <div className="mt-3 h-2 w-full rounded-full bg-slate-800">
              <div className="h-2 rounded-full bg-amber-400" style={{ width: `${course.progress}%` }} />
            </div>

            <p className="mt-3 text-sm text-slate-400">
              {course.lessonsCompleted} / {course.totalLessons} bài học đã hoàn thành
            </p>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

