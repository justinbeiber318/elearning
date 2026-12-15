export default function Progress() {
  const courses = [
    {
      name: 'React đơn giản',
      progress: 70,
      lessonsCompleted: 14,
      totalLessons: 20,
    },
    {
      name: 'JavaScript nâng cao',
      progress: 45,
      lessonsCompleted: 9,
      totalLessons: 20,
    },
    {
      name: 'UI/UX thiết kế chuyên sâu',
      progress: 90,
      lessonsCompleted: 18,
      totalLessons: 20,
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-slate-400">Tiến độ học tập</p>
        <h1 className="text-4xl font-bold text-white">Tiến độ của tôi</h1>
      </div>

      <div className="space-y-6">
        {courses.map((course) => (
          <div key={course.name} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex justify-between text-white font-semibold">
              <span>{course.name}</span>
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
    </div>
  );
}

