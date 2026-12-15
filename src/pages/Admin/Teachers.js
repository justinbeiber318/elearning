import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Mail,
  Users,
  X,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: "easeOut" },
  }),
};

const activityLabels = {
  mentoring_session: "Mentoring 1:1",
  code_review: "Code Review",
  feedback: "Feedback",
  student_followup: "Follow-up",
  curriculum_update: "Cap nhat noi dung",
  qa_support: "Q&A Support",
};

function formatHours(value) {
  return `${Number(value || 0).toFixed(1)}h`;
}

function formatDateTime(value) {
  if (!value) return "Chua cap nhat";

  return new Date(value).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatDate(value) {
  if (!value) return "Chua cap nhat";

  return new Date(value).toLocaleDateString("vi-VN");
}

function getRiskBadgeClass(riskLevel) {
  if (riskLevel === "Cao") {
    return "bg-red-400/15 text-red-300";
  }

  if (riskLevel === "Trung binh") {
    return "bg-amber-400/15 text-amber-300";
  }

  if (riskLevel === "Thap") {
    return "bg-emerald-400/15 text-emerald-300";
  }

  return "bg-white/10 text-white/70";
}

function getStatusBadgeClass(status) {
  if (status === "Dang hoat dong") {
    return "bg-emerald-400/15 text-emerald-300";
  }

  if (status === "On dinh") {
    return "bg-cyan-400/15 text-cyan-300";
  }

  if (status === "Can theo doi") {
    return "bg-amber-400/15 text-amber-300";
  }

  return "bg-white/10 text-white/70";
}

function SummaryStat({ label, value, tone = "text-white" }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b1220]/75 p-4">
      <p className="text-sm text-white/60">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

function TeacherDetailPanel({
  open,
  onClose,
  loading,
  error,
  teacher,
  detail,
}) {
  const mentor = detail?.mentor || teacher;
  const summary = detail?.summary;
  const students = detail?.students || [];
  const courses = detail?.courses || [];
  const activities = detail?.activities || [];
  const activityBreakdown = detail?.activity_breakdown || [];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm"
        >
          <div className="absolute inset-0" onClick={onClose} />

          <motion.aside
            initial={{ x: 36, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 36, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="absolute right-0 top-0 h-full w-full max-w-3xl overflow-y-auto border-l border-white/10 bg-[#020617]/98 p-6 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-cyan-300">
                  teacher detail
                </p>
                <h2 className="mt-2 text-3xl font-bold">
                  {mentor?.full_name || mentor?.name || "Chi tiet giang vien"}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/65">
                  <span className="inline-flex items-center gap-2">
                    <Mail size={15} className="text-cyan-300" />
                    {mentor?.email || "Dang cap nhat"}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      getStatusBadgeClass(mentor?.status)
                    }`}
                  >
                    {mentor?.status || "Dang cap nhat"}
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-3 text-white/70 transition hover:border-red-400/40 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {loading ? (
              <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 text-white/60">
                Dang tai chi tiet giang vien...
              </div>
            ) : error ? (
              <div className="mt-8 rounded-3xl border border-red-400/20 bg-red-400/10 p-6 text-red-300">
                {error}
              </div>
            ) : !detail ? (
              <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 text-white/60">
                Khong co du lieu chi tiet.
              </div>
            ) : (
              <>
                <div className="mt-8 grid gap-4 md:grid-cols-4">
                  <SummaryStat
                    label="Hoc vien dang theo doi"
                    value={summary?.active_students || 0}
                    tone="text-cyan-300"
                  />
                  <SummaryStat
                    label="Khoa hoc phu trach"
                    value={summary?.active_courses || 0}
                    tone="text-amber-300"
                  />
                  <SummaryStat
                    label="Tong thoi gian"
                    value={formatHours(summary?.total_hours || 0)}
                    tone="text-emerald-300"
                  />
                  <SummaryStat
                    label="Hoat dong 7 ngay"
                    value={summary?.activities_7d || 0}
                    tone="text-violet-300"
                  />
                </div>

                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold">Tong quan mentor</h3>
                      <p className="mt-1 text-sm text-white/55">
                        Theo doi workload, hoc vien va thoi diem hoat dong gan nhat.
                      </p>
                    </div>

                    <div className="text-right text-sm text-white/60">
                      <p>Tong hoat dong: {summary?.activities_count || 0}</p>
                      <p>Lan cuoi: {formatDateTime(summary?.last_activity_at)}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                      <p className="text-sm text-white/60">Tong hoc vien tung phu trach</p>
                      <p className="mt-2 text-2xl font-bold text-white">
                        {summary?.total_students || 0}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                      <p className="text-sm text-white/60">Ngay tham gia</p>
                      <p className="mt-2 text-lg font-semibold text-white">
                        {formatDate(mentor?.created_at)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                      <p className="text-sm text-white/60">Thoi gian log</p>
                      <p className="mt-2 text-lg font-semibold text-white">
                        {summary?.total_minutes || 0} phut
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
                  <h3 className="text-xl font-semibold">Breakdown cong viec</h3>
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {activityBreakdown.length === 0 ? (
                      <p className="text-sm text-white/55">
                        Chua co log hoat dong cho mentor nay.
                      </p>
                    ) : (
                      activityBreakdown.map((item) => (
                        <div
                          key={item.activity_type}
                          className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <p className="font-medium text-white">
                              {activityLabels[item.activity_type] || item.activity_type}
                            </p>
                            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/75">
                              {item.total_count} lan
                            </span>
                          </div>
                          <p className="mt-3 text-sm text-white/60">
                            Tong thoi gian: {formatHours(item.total_minutes / 60)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="flex items-center gap-3">
                    <BookOpen className="text-amber-300" size={18} />
                    <h3 className="text-xl font-semibold">Khoa hoc phu trach</h3>
                  </div>

                  <div className="mt-5 space-y-4">
                    {courses.length === 0 ? (
                      <p className="text-sm text-white/55">
                        Chua co khoa hoc nao duoc gan cho mentor nay.
                      </p>
                    ) : (
                      courses.map((course) => (
                        <div
                          key={course.course_id}
                          className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-lg font-semibold text-white">
                                {course.title}
                              </p>
                              <p className="mt-1 text-sm text-white/55">
                                Student: {course.student_names || "Dang cap nhat"}
                              </p>
                            </div>

                            <div className="text-right text-sm text-white/65">
                              <p>{course.students_count} hoc vien</p>
                              <p>Tu {formatDate(course.assigned_since)}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="flex items-center gap-3">
                    <Users className="text-emerald-300" size={18} />
                    <h3 className="text-xl font-semibold">Hoc vien dang mentor</h3>
                  </div>

                  <div className="mt-5 space-y-4">
                    {students.length === 0 ? (
                      <p className="text-sm text-white/55">
                        Chua co hoc vien duoc gan cho mentor nay.
                      </p>
                    ) : (
                      students.map((student) => (
                        <div
                          key={student.id}
                          className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="text-lg font-semibold text-white">
                                {student.full_name}
                              </p>
                              <p className="mt-1 text-sm text-white/60">
                                {student.email}
                              </p>
                              <p className="mt-2 text-sm text-cyan-300">
                                {student.course_title || "Dang cap nhat khoa hoc"}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                  getRiskBadgeClass(student.risk_level)
                                }`}
                              >
                                Risk {student.risk_level}
                              </span>
                              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/75">
                                {student.status}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-3 md:grid-cols-3">
                            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                              <p className="text-xs uppercase tracking-[0.16em] text-white/45">
                                Risk score
                              </p>
                              <p className="mt-2 text-lg font-semibold text-white">
                                {student.risk_score}
                              </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                              <p className="text-xs uppercase tracking-[0.16em] text-white/45">
                                Completion
                              </p>
                              <p className="mt-2 text-lg font-semibold text-white">
                                {student.completion_rate}%
                              </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                              <p className="text-xs uppercase tracking-[0.16em] text-white/45">
                                Assigned
                              </p>
                              <p className="mt-2 text-lg font-semibold text-white">
                                {formatDate(student.assigned_at)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-white/70">
                            <p className="font-medium text-white">Ghi chu mentor</p>
                            <p className="mt-2">{student.note || "Chua co ghi chu."}</p>
                            {student.recommended_action ? (
                              <>
                                <p className="mt-3 font-medium text-white">
                                  Goi y can thiep
                                </p>
                                <p className="mt-2">{student.recommended_action}</p>
                              </>
                            ) : null}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
                  <div className="flex items-center gap-3">
                    <Activity className="text-violet-300" size={18} />
                    <h3 className="text-xl font-semibold">Hoat dong gan day</h3>
                  </div>

                  <div className="mt-5 space-y-4">
                    {activities.length === 0 ? (
                      <p className="text-sm text-white/55">
                        Chua co log hoat dong.
                      </p>
                    ) : (
                      activities.map((activity) => (
                        <div
                          key={activity.id}
                          className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300">
                                  {activityLabels[activity.activity_type] ||
                                    activity.activity_type}
                                </span>
                                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                                  {activity.duration_minutes} phut
                                </span>
                              </div>

                              <p className="mt-3 text-lg font-semibold text-white">
                                {activity.title}
                              </p>
                              <p className="mt-2 text-sm leading-6 text-white/65">
                                {activity.details}
                              </p>
                            </div>

                            <div className="text-right text-sm text-white/55">
                              <p>{formatDateTime(activity.activity_time)}</p>
                              <p className="mt-1">
                                {activity.course_title || "Khong gan khoa hoc"}
                              </p>
                              <p className="mt-1">
                                {activity.student_name || "Khong gan hoc vien"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [teacherDetail, setTeacherDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchTeachers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users/mentors");
      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Khong the tai danh sach giang vien");
        setTeachers([]);
        return;
      }

      setTeachers(data.mentors || []);
    } catch (error) {
      console.error("Loi fetch teachers:", error);
      setMessage("Khong the ket noi toi server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleOpenTeacherDetail = async (teacher) => {
    setSelectedTeacher(teacher);
    setTeacherDetail(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const res = await fetch(`http://localhost:5000/api/users/mentors/${teacher.id}`);
      const data = await res.json();

      if (!data.success) {
        setDetailError(data.message || "Khong the tai chi tiet giang vien");
        return;
      }

      setTeacherDetail(data);
    } catch (error) {
      console.error("Loi fetch teacher detail:", error);
      setDetailError("Khong the ket noi toi server");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setSelectedTeacher(null);
    setTeacherDetail(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const summary = useMemo(() => {
    return {
      totalTeachers: teachers.length,
      totalClasses: teachers.reduce(
        (sum, item) => sum + Number(item.classes_count || 0),
        0
      ),
      totalStudents: teachers.reduce(
        (sum, item) => sum + Number(item.students_count || 0),
        0
      ),
      totalHours: teachers.reduce(
        (sum, item) => sum + Number(item.total_hours || 0),
        0
      ),
    };
  }, [teachers]);

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="relative z-10"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
          admin teachers
        </p>
        <h1 className="mt-2 text-3xl font-bold">Quan ly giang vien</h1>
        <p className="mt-2 max-w-3xl text-white/60">
          Theo doi mentor dang phu trach ai, cong viec da lam, tong so gio da
          mentor va cac hoat dong gan day trong he thong.
        </p>
      </motion.div>

      {message ? (
        <motion.div
          initial="hidden"
          animate="show"
          custom={0.04}
          variants={fadeUp}
          className="relative z-10 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-300"
        >
          {message}
        </motion.div>
      ) : null}

      <div className="relative z-10 grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-white/60">Tong giang vien</p>
          <h3 className="mt-3 text-3xl font-bold text-cyan-300">
            {summary.totalTeachers}
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-white/60">Tong khoa hoc phu trach</p>
          <h3 className="mt-3 text-3xl font-bold text-amber-300">
            {summary.totalClasses}
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-white/60">Tong hoc vien dang mentor</p>
          <h3 className="mt-3 text-3xl font-bold text-emerald-300">
            {summary.totalStudents}
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
          <p className="text-sm text-white/60">Tong gio mentor</p>
          <h3 className="mt-3 text-3xl font-bold text-violet-300">
            {summary.totalHours.toFixed(1)}h
          </h3>
        </div>
      </div>

      <div className="relative z-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-white/60">
            Dang tai du lieu giang vien...
          </div>
        ) : teachers.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-white/10 bg-white/5 p-6 text-white/60">
            Chua co du lieu giang vien.
          </div>
        ) : (
          teachers.map((teacher, index) => (
            <motion.div
              key={teacher.id}
              initial="hidden"
              animate="show"
              custom={0.06 * index}
              variants={fadeUp}
              whileHover={{ y: -6, scale: 1.01 }}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-400/10 blur-2xl" />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{teacher.full_name}</h2>
                  <p className="mt-2 text-sm text-slate-400">{teacher.email}</p>
                </div>

                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3">
                  <GraduationCap className="text-cyan-300" size={20} />
                </div>
              </div>

              <p className="relative z-10 mt-4 min-h-[48px] text-sm leading-6 text-white/65">
                {teacher.subject || "Dang cap nhat chuyen mon"}
              </p>

              <div className="relative z-10 mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                  <div className="flex items-center gap-2 text-white/60">
                    <BookOpen size={16} className="text-amber-300" />
                    <span className="text-sm">Khoa hoc</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-amber-300">
                    {teacher.classes_count}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                  <div className="flex items-center gap-2 text-white/60">
                    <Users size={16} className="text-emerald-300" />
                    <span className="text-sm">Hoc vien</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-emerald-300">
                    {teacher.students_count}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                  <div className="flex items-center gap-2 text-white/60">
                    <Clock3 size={16} className="text-violet-300" />
                    <span className="text-sm">Tong gio</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-violet-300">
                    {formatHours(teacher.total_hours)}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1220]/70 p-4">
                  <div className="flex items-center gap-2 text-white/60">
                    <Activity size={16} className="text-cyan-300" />
                    <span className="text-sm">7 ngay</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-cyan-300">
                    {teacher.activities_7d}
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between gap-4">
                <div
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
                    getStatusBadgeClass(teacher.status)
                  }`}
                >
                  <BadgeCheck size={14} />
                  {teacher.status}
                </div>

                <button
                  onClick={() => handleOpenTeacherDetail(teacher)}
                  className="inline-flex items-center gap-2 text-amber-400 transition hover:underline"
                >
                  Xem chi tiet
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="relative z-10 mt-4 flex items-center gap-2 text-xs text-white/45">
                <CalendarDays size={14} />
                Lan cuoi: {formatDateTime(teacher.last_activity_at)}
              </div>
            </motion.div>
          ))
        )}
      </div>

      <TeacherDetailPanel
        open={Boolean(selectedTeacher)}
        onClose={handleCloseDetail}
        loading={detailLoading}
        error={detailError}
        teacher={selectedTeacher}
        detail={teacherDetail}
      />
    </div>
  );
}
