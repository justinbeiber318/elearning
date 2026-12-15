import DashboardLayout from "./DashboardLayout";
import PublicLayout from "./PublicLayout";

export default function RoleLayout({ role, children }) {

  if (role === "student") {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  if (role === "teacher") {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  if (role === "admin") {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  return <PublicLayout>{children}</PublicLayout>;
}