import StatCard from '../../components/common/display/StatCard';
import StudentCourseCard from '../../components/student/StudentCourseCard';
import { useEffect, useState } from 'react';
import { apiUrl } from '../../api';

export default function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const fetchCourses = async () => {
      if (!user?.id) {
        setError('Vui lòng đăng nhập để xem tiến độ học tập.');
        return;
      }
      try {
        const response = await fetch(apiUrl(`courses/student/${user.id}`));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setCourses(Array.isArray(data.courses) ? data.courses : []);
      } catch (fetchError) {
        console.error('Loi tai tong quan hoc vien:', fetchError);
        setError('Không thể tải dữ liệu khóa học. Vui lòng thử lại sau.');
      }
    };
    fetchCourses();
  }, [user?.id]);

  const completedLessons = courses.reduce((sum, course) => sum + Number(course.lessons || 0), 0);
  const stats = [
    { title: 'Khóa học', value: courses.length },
    { title: 'Bài học đã hoàn thành', value: completedLessons },
    { title: 'Chứng chỉ', value: courses.filter((course) => course.progress >= 100).length },
  ];

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <div
          className="absolute inset-0 bg-center bg-cover"
          style={{ backgroundImage: "url('/assets/hero-student-background.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#020617] via-[#020617]/70 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_45%)]" />

        <div className="relative z-10 p-8 md:p-10">
          <p className="mb-2 text-sm text-slate-300/80">Chào mừng bạn quay trở lại</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">Trang chủ</h1>
          <p className="mt-3 max-w-2xl text-sm md:text-base text-slate-300/80">
            Tiếp tục lộ trình, theo dõi bài tập và tham gia cộng đồng để học hiệu quả hơn.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <StatCard key={item.title} title={item.title} value={item.value} />
        ))}
      </section>

      {error && <p className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-4 text-rose-200">{error}</p>}

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Tiếp tục học</h2>
          <span className="text-sm text-slate-400">{courses.length} khóa học đang tiến hành</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {courses.map((course) => (
            <StudentCourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>
    </div>
  );
}

