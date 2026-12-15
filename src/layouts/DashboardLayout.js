import StudentHeader from "../components/student/StudentHeader";
import StudentSidebar from "../components/student/StudentSidebar";

export default function DashboardLayout({ children }) {

  return (
    <div className="bg-[#020617] min-h-screen text-white">

      <StudentHeader />

      <div className="flex">

        <StudentSidebar />

        <main className="flex-1 p-10">
          {children}
        </main>

      </div>

    </div>
  );
}