import { NavLink } from "react-router-dom";

export default function AdminSidebar() {
  const navClass = ({ isActive }) =>
    `block rounded-xl px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-amber-400 text-slate-950"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <aside className="min-h-[calc(100vh-80px)] w-64 border-r border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
          Trang quản trị viên
        </p>
      </div>

      <nav className="space-y-2">
        <NavLink to="/admin" end className={navClass}>
          Trang chủ
        </NavLink>

        <NavLink to="/admin/courses" className={navClass}>
          Khóa học
        </NavLink>

        <NavLink to="/admin/students" className={navClass}>
          Học viên
        </NavLink>

        <NavLink to="/admin/teachers" className={navClass}>
          Giáo viên
        </NavLink>
      </nav>
    </aside>
  );
}