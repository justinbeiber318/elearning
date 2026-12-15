import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, PencilLine, X, ArrowUpRight } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: "easeOut" },
  }),
};

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: "",
    price: "",
    level: "",
    duration: "",
    lessons_count: "",
    image: "",
    description: "",
  });

  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/courses");
      const data = await res.json();

      if (data.success) {
        setCourses(data.courses);
      }
    } catch (error) {
      console.error("Loi lay danh sach khoa hoc:", error);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.title || !formData.slug) {
      setMessage("Vui lòng nhập tên khóa học và slug");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price) || 0,
          lessons_count: Number(formData.lessons_count) || 0,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Thêm khóa học thất bại");
        return;
      }

      setMessage("Thêm khóa học thành công");

      setFormData({
        title: "",
        slug: "",
        category: "",
        price: "",
        level: "",
        duration: "",
        lessons_count: "",
        image: "",
        description: "",
      });

      fetchCourses();

      setTimeout(() => {
        setShowForm(false);
        setMessage("");
      }, 1000);
    } catch (error) {
      console.error("Loi them khoa hoc:", error);
      setMessage("Không thể kết nối tới server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

      <motion.div initial="hidden" animate="show" variants={fadeUp} className="relative z-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">admin courses</p>
            <h1 className="mt-2 text-3xl font-bold">Quản lý Khóa học</h1>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950"
          >
            <Plus size={18} />
            Thêm Khóa học
          </button>
        </div>
      </motion.div>

      {showForm && (
        <motion.div
          initial="hidden"
          animate="show"
          custom={0.08}
          variants={fadeUp}
          className="relative z-10 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Thêm khóa học mới</h2>
            <button
              onClick={() => {
                setShowForm(false);
                setMessage("");
              }}
              className="inline-flex items-center gap-2 text-white/60 hover:text-red-400"
            >
              <X size={18} />
              Đóng
            </button>
          </div>

          <form onSubmit={handleCreateCourse} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              type="text"
              name="title"
              placeholder="Tên khóa học"
              value={formData.title}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="text"
              name="slug"
              placeholder="Slug, ví dụ: react-co-ban"
              value={formData.slug}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="text"
              name="category"
              placeholder="Danh mục"
              value={formData.category}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="number"
              name="price"
              placeholder="Giá"
              value={formData.price}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="text"
              name="level"
              placeholder="Trình độ"
              value={formData.level}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="text"
              name="duration"
              placeholder="Thời lượng"
              value={formData.duration}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="number"
              name="lessons_count"
              placeholder="Số bài học"
              value={formData.lessons_count}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <input
              type="text"
              name="image"
              placeholder="Đường dẫn ảnh"
              value={formData.image}
              onChange={handleChange}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none"
            />

            <textarea
              name="description"
              placeholder="Mô tả khóa học"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none md:col-span-2"
            />

            {message && (
              <p className="text-sm text-amber-300 md:col-span-2">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950 disabled:opacity-60 md:col-span-2"
            >
              {loading ? "Đang thêm..." : "Lưu khóa học"}
            </button>
          </form>
        </motion.div>
      )}

      <motion.div
        initial="hidden"
        animate="show"
        custom={0.12}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
      >
        <div className="mb-4 flex items-center gap-2 px-2">
          <BookOpen className="text-cyan-300" size={20} />
          <h2 className="text-xl font-semibold">Danh sách khóa học</h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4">Khóa học</th>
                <th className="px-6 py-4">Danh mục</th>
                <th className="px-6 py-4">Giá</th>
                <th className="px-6 py-4">Bài học</th>
                <th className="px-6 py-4">Hoạt động</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course, index) => (
                <motion.tr
                  key={course.id}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  custom={0.04 * index}
                  variants={fadeUp}
                  className="border-t border-white/10"
                >
                  <td className="px-6 py-4 font-medium">{course.title}</td>
                  <td className="px-6 py-4">{course.category || "-"}</td>
                  <td className="px-6 py-4">{course.price || 0}</td>
                  <td className="px-6 py-4">{course.lessons_count || 0}</td>
                  <td className="px-6 py-4">
                    <button className="inline-flex items-center gap-2 text-amber-400 hover:underline">
                      <PencilLine size={14} />
                      Chỉnh sửa
                      <ArrowUpRight size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}

              {courses.length === 0 && (
                <tr>
                  <td className="px-6 py-6 text-white/60" colSpan="5">
                    Chưa có khóa học nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}