import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Award,
  User,
  CheckCircle,
  Clock,
  Bell,
  Calendar,
  MessageSquare,
  FileText,
} from "lucide-react";

const navClass = ({ isActive }) =>
  [
    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
    isActive
      ? "bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/20"
      : "text-slate-300 hover:bg-white/5 hover:text-white",
  ].join(" ");

export default function StudentSidebar() {
  return (
    <aside className="sticky top-28 h-fit w-64 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl max-h-[calc(100vh-120px)] overflow-y-auto">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
          Trang chủ dành cho học viên
        </p>
        <h2 className="mt-2 text-lg font-semibold text-white">
          Trung tâm học tâp của bạn
        </h2>
      </div>

      <nav className="space-y-2">
        {/* Main Navigation */}
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-slate-500 px-4 mb-3 font-semibold">Chính</p>
          
          <NavLink to="/student" end className={navClass}>
            <LayoutDashboard size={18} />
            Trang chủ
          </NavLink>

          <NavLink to="/student/courses" className={navClass}>
            <BookOpen size={18} />
            Khóa học của tôi
          </NavLink>

          <NavLink to="/student/progress" className={navClass}>
            <TrendingUp size={18} />
            Tiến độ học tập
          </NavLink>

          <NavLink to="/student/certificates" className={navClass}>
            <Award size={18} />
            Chứng chỉ
          </NavLink>
        </div>

        {/* Learning Management */}
        <div className="mb-6 border-t border-white/10 pt-4">
          <p className="text-xs uppercase tracking-widest text-slate-500 px-4 mb-3 font-semibold">Quản lý bài tập</p>
          
          <NavLink to="/student/assignments" className={navClass}>
            <FileText size={18} />
            Bài tập
          </NavLink>

          <NavLink to="/student/quizzes" className={navClass}>
            <CheckCircle size={18} />
            Bài kiểm tra
          </NavLink>

          <NavLink to="/student/calendar" className={navClass}>
            <Calendar size={18} />
            Lịch biểu
          </NavLink>
        </div>

        {/* Community */}
        <div className="mb-6 border-t border-white/10 pt-4">
          <p className="text-xs uppercase tracking-widest text-slate-500 px-4 mb-3 font-semibold">Cộng đồng</p>
          
          <NavLink to="/student/forum" className={navClass}>
            <MessageSquare size={18} />
            Diễn đàn thảo luận
          </NavLink>

          <NavLink to="/student/notifications" className={navClass}>
            <Bell size={18} />
            Thông báo
          </NavLink>
        </div>

        {/* Account */}
        <div className="border-t border-white/10 pt-4">
          <p className="text-xs uppercase tracking-widest text-slate-500 px-4 mb-3 font-semibold">Tài khoản</p>
          
          <NavLink to="/student/profile" className={navClass}>
            <User size={18} />
            Thông tin cá nhân
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}