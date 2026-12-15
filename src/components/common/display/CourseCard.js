import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import { Link } from 'react-router-dom';

export default function CourseCard({ title, instructor, progress, id, slug }) {
  const coursePath = slug ? `/courses/${slug}` : id != null ? `/courses/${id}` : '/courses';

  return (
    <Card className="hover:scale-[1.02]">
      <h3 className="text-lg font-semibold mb-2 text-white">{title}</h3>

      {instructor && <p className="text-gray-400 text-sm mb-3">{instructor}</p>}

      {progress !== undefined && (
        <>
          <ProgressBar value={progress} />
          <p className="text-sm text-gray-400 mt-2">{progress}% hoàn thành</p>
        </>
      )}

      <Link to={coursePath} className="text-amber-400 text-sm hover:underline mt-4 block">
        Xem khóa học →
      </Link>
    </Card>
  );
}

