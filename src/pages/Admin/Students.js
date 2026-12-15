import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, ShieldCheck, Trash2, ArrowUpRight } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: "easeOut" },
  }),
};

export default function AdminStudents() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users");
      const data = await res.json();

      if (data.success) {
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Loi lay danh sach nguoi dung:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChangeRole = async (userId, newRole) => {
    setMessage("");

    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Cap nhat role that bai");
        return;
      }

      setMessage("Cap nhat role thanh cong");
      fetchUsers();
    } catch (error) {
      console.error("Loi cap nhat role:", error);
      setMessage("Khong the ket noi toi server");
    }
  };

  const handleDeleteUser = async (userId) => {
    const confirmDelete = window.confirm("Ban co chac muon xoa tai khoan nay khong?");
    if (!confirmDelete) return;

    setMessage("");

    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Xoa tai khoan that bai");
        return;
      }

      setMessage("Xoa tai khoan thanh cong");
      fetchUsers();
    } catch (error) {
      console.error("Loi xoa tai khoan:", error);
      setMessage("Khong the ket noi toi server");
    }
  };

  return (
    <div className="relative overflow-hidden space-y-8 text-white">
      <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

      <motion.div initial="hidden" animate="show" variants={fadeUp} className="relative z-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">admin users</p>
            <h1 class withholding className="mt-2 text-3xl font-bold">Quản lý Học viên</h1>
          </div>
        </div>
      </motion.div>

      {message && (
        <motion.div
          initial="hidden"
          animate="show"
          custom={0.06}
          variants={fadeUp}
          className="relative z-10 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-300"
        >
          {message}
        </motion.div>
      )}

      <motion.div
        initial="hidden"
        animate="show"
        custom={0.1}
        variants={fadeUp}
        className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
      >
        <div className="mb-4 flex items-center gap-2 px-2">
          <Users className="text-cyan-300" size={20} />
          <h2 className="text-xl font-semibold">Danh sách tài khoản</h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Họ tên</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Ngày tạo</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-6 py-6 text-white/60" colSpan="6">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user, index) => (
                  <motion.tr
                    key={user.id}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    custom={0.04 * index}
                    variants={fadeUp}
                    className="border-t border-white/10"
                  >
                    <td className="px-6 py-4">{user.id}</td>
                    <td className="px-6 py-4 font-medium">{user.full_name}</td>
                    <td className="px-6 py-4 text-white/75">{user.email}</td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2">
                        <ShieldCheck size={15} className="text-cyan-300" />
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.id, e.target.value)}
                          className="rounded-lg border border-white/10 bg-[#0f172a] px-3 py-2 text-sm text-white outline-none"
                        >
                          <option value="student">student</option>
                          <option value="mentor">mentor</option>
                          <option value="admin">admin</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {new Date(user.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <button className="inline-flex items-center gap-2 text-amber-400 hover:underline">
                          Xem chi tiết
                          <ArrowUpRight size={14} />
                        </button>

                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="inline-flex items-center gap-2 text-red-400 hover:underline"
                        >
                          <Trash2 size={14} />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td className="px-6 py-6 text-white/60" colSpan="6">
                    Chưa có người dùng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}