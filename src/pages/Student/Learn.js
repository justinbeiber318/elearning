import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import LessonList from "../../components/common/display/LessonList";

const API_BASE_URL = "http://localhost:5000/api";

export default function Learn() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userId = user?.id;
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadLessons() {
      setLoading(true);
      setError("");

      try {
        const query = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
        const response = await fetch(
          `${API_BASE_URL}/lessons/course/${courseId}${query}`
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Không thể tải danh sách bài học.");
        }

        if (active) setLessons(data.lessons);
      } catch (requestError) {
        console.error("Lỗi tải danh sách bài học:", requestError);
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLessons();
    return () => {
      active = false;
    };
  }, [courseId, userId]);

  return (
    <DashboardLayout>
      <section className="w-full text-white">
        <h1 className="text-3xl font-bold">Lộ trình bài học</h1>
        <p className="mt-2 text-slate-400">
          Học theo thứ tự; hoàn thành bài tiên quyết để mở bài tiếp theo.
        </p>

        {loading ? (
          <p className="mt-8 text-slate-300">Đang tải bài học...</p>
        ) : error ? (
          <p className="mt-8 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-red-300">
            {error}
          </p>
        ) : lessons.length === 0 ? (
          <p className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4 text-slate-300">
            Khóa học này chưa có bài học.
          </p>
        ) : (
          <div className="mt-8 max-w-3xl">
            <LessonList
              lessons={lessons}
              onSelect={(lesson) =>
                navigate(`/student/lesson/${lesson.id}`)
              }
            />
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
