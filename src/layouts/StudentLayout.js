import { Outlet, Link, useNavigate, Navigate, useLocation } from "react-router-dom";
import BackgroundGlow from "../animations/BackgroundGlow";
import StudentHeader from "../components/student/StudentHeader";
import StudentSidebar from "../components/student/StudentSidebar";

export default function StudentLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isStudentHome = location.pathname === "/student";

  return (
    <div className="relative min-h-screen bg-[#020617] text-white">
      <BackgroundGlow />

      <div className="relative z-10">
        <StudentHeader
          logo={<Link to="/student">UniLearn</Link>}
          menuItems={[
            { href: "/student", label: "Trang chủ" },
            { href: "/student/overview", label: "Tổng quan" },
            { href: "/student/courses", label: "Khóa học của tôi" },
            { href: "/student/learn/1", label: "Trang học tập" },
          ]}
          rightContent={
            <>
              <Link
                to="/"
                className="text-sm text-gray-300 transition hover:text-amber-400"
              >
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

       <div
  className={`px-6 py-8 ${
    isStudentHome ? "w-full" : "mx-auto flex max-w-7xl"
  }`}
>
          {!isStudentHome && <StudentSidebar />}

          <main className={isStudentHome ? "w-full" : "flex-1 pl-8"}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}