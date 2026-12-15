import { Outlet, Link, useNavigate, Navigate } from 'react-router-dom';

export default function MentorLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/mentor" className="text-xl font-bold text-amber-300">
            UniLearn Mentor
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/" className="text-white/70 hover:text-amber-400">
              Trang chủ
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/80 hover:border-amber-400 hover:text-white"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl px-6 py-8">
        <aside className="w-64 shrink-0 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <nav className="space-y-3">
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor">
              Bảng điều khiển
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/classes">
              Lớp học
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/students">
              Học viên
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/schedule">
              Lịch mentoring
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/reviews">
              Chấm bài
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/analytics">
              Thống kê
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/risk-alerts">
              Cảnh báo rủi ro
            </Link>
            <Link className="block rounded-xl px-4 py-3 hover:bg-white/5" to="/mentor/profile">
              Hồ sơ
            </Link>
          </nav>
        </aside>

        <main className="flex-1 pl-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

