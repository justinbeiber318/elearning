import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  GraduationCap,
  BarChart3,
  Eye,
  ShoppingCart,
} from "lucide-react";

const navClass = ({ isActive }) =>
  [
    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
    isActive
      ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20"
      : "text-slate-300 hover:bg-white/5 hover:text-white",
  ].join(" ");

export default function AdminSidebar() {
  return (
    <aside className="sticky top-28 h-fit w-72 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
          Trung tâm điều khiển cho quản trị viên
        </p>
        <h2 className="mt-2 text-lg font-semibold text-white">
          Trung tâm điều khiển Admin
        </h2>
      </div>

      <nav className="space-y-6">
        <div>
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Tổng quan
          </p>

          <div className="space-y-2">
            <NavLink to="/admin" end className={navClass}>
              <LayoutDashboard size={18} />
              Trang chủ
            </NavLink>
          </div>
        </div>

        <div>
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Quản lý nội dung
          </p>

          <div className="space-y-2">
            <NavLink to="/admin/courses" className={navClass}>
              <BookOpen size={18} />
              Khoá học
            </NavLink>

            <NavLink to="/admin/students" className={navClass}>
              <Users size={18} />
              Học viên
            </NavLink>

            <NavLink to="/admin/teachers" className={navClass}>
              <GraduationCap size={18} />
              Giáo viên
            </NavLink>
          </div>
        </div>

        <div>
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Phân tích và báo cáo
          </p>

          <div className="space-y-2">
            <NavLink to="/admin/traffic" className={navClass}>
              <BarChart3 size={18} />
              Số lượng người truy cập
            </NavLink>

            <NavLink to="/admin/course-views" className={navClass}>
              <Eye size={18} />
              Số luợng người xem khóa học
            </NavLink>

            <NavLink to="/admin/course-sales" className={navClass}>
              <ShoppingCart size={18} />
              Số luợng khóa học đã bán
            </NavLink>
          </div>
        </div>
      </nav>
    </aside>
  );
}