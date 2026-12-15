export default function LessonList({ lessons = [], current, onSelect }) {
  return (
    <div className="
      bg-white/5
      border border-white/10
      rounded-xl
      p-4
      backdrop-blur
    ">

      <h3 className="text-white font-semibold mb-4">
        Bài học
      </h3>

      <ul className="space-y-3">

        {lessons.map((lesson, index) => {
          const isObject = typeof lesson === "object" && lesson !== null;
          const title = isObject ? lesson.title : lesson;
          const isCurrent =
            current === (isObject ? lesson.id : index);
          const isLocked = Boolean(isObject && lesson.is_locked);
          const isCompleted = Boolean(isObject && lesson.completed);

          return (
            <li key={isObject ? lesson.id : index}>
              <button
                type="button"
                disabled={isLocked || !onSelect}
                onClick={() => onSelect?.(lesson, index)}
                className={`w-full rounded-lg text-left text-sm transition ${
                  isCurrent
                    ? "text-amber-400"
                    : isLocked
                    ? "cursor-not-allowed text-slate-500"
                    : "text-gray-300 hover:text-amber-400"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span>
                    Bài {isObject ? lesson.lesson_order : index + 1}: {title}
                  </span>
                  <span className="shrink-0 text-xs">
                    {isCompleted ? "Đã hoàn thành" : isLocked ? "Đã khóa" : ""}
                  </span>
                </span>
              </button>
            </li>
          );
        })}

      </ul>

    </div>
  );
}