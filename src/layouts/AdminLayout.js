import { Outlet, Link, useNavigate, Navigate } from 'react-router-dom';
import BackgroundGlow from '../animations/BackgroundGlow';
import AdminHeader from '../components/admin/AdminHeader';
import AdminSidebar from '../components/admin/AdminSidebar';

export default function AdminLayout() {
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
    <div className="relative min-h-screen bg-[#020617] text-white">
      <BackgroundGlow />

      <div className="relative z-10">
        <AdminHeader
          logo={<Link to="/admin">UniLearn Admin</Link>}
          menuItems={[
            { href: '/admin', label: 'Bảng điều khiển' },
            { href: '/admin/courses', label: 'Khóa học' },
            { href: '/admin/students', label: 'Học viên' },
            { href: '/admin/teachers', label: 'Giảng viên' },
          ]}
          rightContent={
            <>
              <Link to="/" className="text-sm text-gray-300 transition hover:text-amber-400">
                Trang chủ
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-amber-400 hover:text-white"
              >
                Đăng xuất
              </button>
            </>
          }
        />

        <div className="mx-auto flex max-w-7xl px-6 py-8">
          <AdminSidebar />
          <main className="flex-1 pl-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

