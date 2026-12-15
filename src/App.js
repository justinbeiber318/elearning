import { Routes, Route } from "react-router-dom";
import "./App.css";

import Home from "./pages/Home";
import CourseDetail from "./pages/CourseDetail";
import Login from "./components/login";
import Register from "./components/Register";
import NewUserDashboard from "./pages/NewUserDashboard";
import Courses from "./pages/Courses";
// Mentor
import MentorLayout from "./layouts/MentorLayout";
import MentorDashboard from "./pages/Mentor/Dashboard";
import MentorMyClasses from "./pages/Mentor/MyClasses";
import MentorStudents from "./pages/Mentor/Students";
import MentorSchedule from "./pages/Mentor/Schedule";
import MentorReviews from "./pages/Mentor/Reviews";
import MentorAnalytics from "./pages/Mentor/Analytics";
import MentorRiskAlerts from "./pages/Mentor/RiskAlerts";
import MentorProfile from "./pages/Mentor/Profile";

// Student
import StudentLayout from "./layouts/StudentLayout";
import StudentDashboard from "./pages/Student/Dashboard";
import MyCourses from "./pages/Student/MyCourses";
import Learn from "./pages/Student/Learn";
import LessonPage from "./pages/Student/LessonPage";
import Progress from "./pages/Student/Progress";
import Certificates from "./pages/Student/Certificates";
import Profile from "./pages/Student/Profile";
import Assignments from "./pages/Student/Assignments";
import Quizzes from "./pages/Student/Quizzes";
import Calendar from "./pages/Student/Calendar";
import Forum from "./pages/Student/Forum";
import Notifications from "./pages/Student/Notifications";

// Admin
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminCourses from "./pages/Admin/Courses";
import AdminStudents from "./pages/Admin/Students";
import AdminTeachers from "./pages/Admin/Teachers";
import TrafficAnalytics from "./pages/Admin/TrafficAnalytics";
import CourseViewsAnalytics from "./pages/Admin/CourseViewsAnalytics";
import CourseSalesAnalytics from "./pages/Admin/CourseSalesAnalytics";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:id" element={<CourseDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<NewUserDashboard />} />
        <Route path="overview" element={<StudentDashboard />} />
        <Route path="courses" element={<MyCourses />} />
        <Route path="learn/:courseId" element={<Learn />} />
        <Route path="lesson/:lessonId" element={<LessonPage />} />
        <Route path="progress" element={<Progress />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="profile" element={<Profile />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="quizzes" element={<Quizzes />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="forum" element={<Forum />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="traffic" element={<TrafficAnalytics />} />
        <Route path="course-views" element={<CourseViewsAnalytics />} />
        <Route path="course-sales" element={<CourseSalesAnalytics />} />
      </Route>
      {/* Mentor */}
      <Route path="/mentor" element={<MentorLayout />}>
        <Route index element={<MentorDashboard />} />
        <Route path="classes" element={<MentorMyClasses />} />
        <Route path="students" element={<MentorStudents />} />
        <Route path="schedule" element={<MentorSchedule />} />
        <Route path="reviews" element={<MentorReviews />} />
        <Route path="analytics" element={<MentorAnalytics />} />
        <Route path="risk-alerts" element={<MentorRiskAlerts />} />
        <Route path="profile" element={<MentorProfile />} />
      </Route>

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
