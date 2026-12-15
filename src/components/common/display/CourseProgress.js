import Card from "../ui/Card";
import ProgressBar from "../ui/ProgressBar";

export default function CourseProgress({
  title,
  progress,
  lessons,
}) {
  return (
    <Card className="hover:scale-[1.02]">

      <h3 className="text-lg font-semibold text-white mb-3">
        {title}
      </h3>

      <ProgressBar value={progress} />

      <p className="text-gray-400 text-sm mt-3">
        {progress}% Hoàn thành • {lessons} bài học đã hoàn thành
      </p>

    </Card>
  );
}