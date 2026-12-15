import { useEffect, useState } from 'react';
import StudentCourseCard from '../../components/student/StudentCourseCard';
import ScrollRevealAnimation from '../../animations/ScrollRevealAnimation';
import { apiUrl } from '../../api';

export default function MyCourses() {
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user?.id) {
      setError('Vui lòng đăng nhập để xem khóa học.');
      setLoading(false);
      return;
    }
    fetch(apiUrl(`courses/student/${user.id}`))
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => setCourses(Array.isArray(data.courses) ? data.courses : []))
      .catch((fetchError) => {
        console.error('Loi tai khoa hoc cua hoc vien:', fetchError);
        setError('Không thể tải khóa học. Vui lòng thử lại sau.');
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  const filteredCourses = courses.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-slate-400">Trung tâm học tập</p>
          <h1 className="text-4xl font-bold text-white">Khóa học của tôi</h1>
        </div>

        <input
          type="text"
          placeholder="Tìm kiếm khóa học..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white outline-none border border-white/10"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-slate-400">Tổng số khóa học</p>
          <h3 className="text-3xl font-bold text-white">{courses.length}</h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-slate-400">Đang học</p>
          <h3 className="text-3xl font-bold text-white">{courses.filter((c) => c.progress < 100).length}</h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-sm text-slate-400">Hoàn thành</p>
          <h3 className="text-3xl font-bold text-white">{courses.filter((c) => c.progress === 100).length}</h3>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-400">Đang tải khóa học...</p>
      ) : error ? (
        <p className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-4 text-rose-200">{error}</p>
      ) : (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredCourses.map((course) => (
          <ScrollRevealAnimation key={course.id}>
            <StudentCourseCard course={course} />
          </ScrollRevealAnimation>
        ))}
      </div>
      )}

      {!loading && !error && filteredCourses.length === 0 && <p className="text-slate-400 text-sm">Không tìm thấy khóa học nào.</p>}
    </div>
  );
}

