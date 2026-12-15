import { useState } from 'react';
import StudentCourseCard from '../../components/student/StudentCourseCard';
import ScrollRevealAnimation from '../../animations/ScrollRevealAnimation';

export default function MyCourses() {
  const [search, setSearch] = useState('');

  const courses = [
    {
      id: 1,
      title: 'React cho người mới bắt đầu',
      progress: 60,
      lessons: 12,
      totalLessons: 20,
      instructor: 'Huy',
      duration: '8h 30m',
      level: 'Người mới bắt đầu',
    },
    {
      id: 2,
      title: 'JavaScript nâng cao',
      progress: 30,
      lessons: 6,
      totalLessons: 20,
      instructor: 'Hải',
      duration: '12h 10m',
      level: 'Nâng cao',
    },
    {
      id: 3,
      title: 'UI/UX thiết kế chuyên sâu',
      progress: 100,
      lessons: 18,
      totalLessons: 18,
      instructor: 'Hoàng',
      duration: '6h 45m',
      level: 'Tất cả cấp độ',
    },
  ];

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

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredCourses.map((course) => (
          <ScrollRevealAnimation key={course.id}>
            <StudentCourseCard course={course} />
          </ScrollRevealAnimation>
        ))}
      </div>

      {filteredCourses.length === 0 && <p className="text-slate-400 text-sm">Không tìm thấy khóa học nào.</p>}
    </div>
  );
}

