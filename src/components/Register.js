import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from '../api';

export default function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (!savedUser) return;

    if (savedUser.role === 'admin') navigate('/admin');
    else if (savedUser.role === 'mentor') navigate('/mentor');
    else navigate('/student');
  }, [navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!fullName || !email || !password) {
      setMessage('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(apiUrl('auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, password }),
      });

      const data = await response.json();
      if (!data.success) {
        setMessage(data.message || 'Đăng ký thất bại');
        return;
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/student');
    } catch (error) {
      console.error('Lỗi đăng ký:', error);
      setMessage('Không thể kết nối tới server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#111827] relative overflow-hidden">
      <div className="absolute top-6 left-6 z-10">
        <Link to="/" className="text-white/60 hover:text-amber-400 text-sm flex items-center gap-2 transition">
          ← Quay trở lại trang chủ
        </Link>
      </div>

      <div className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl top-10 left-10"></div>
      <div className="absolute w-96 h-96 bg-amber-500/20 rounded-full blur-3xl bottom-10 right-10"></div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.8)] rounded-3xl p-10 w-[380px] text-white"
      >
        <h2 className="text-3xl font-bold mb-2">Tạo tài khoản</h2>
        <p className="text-white/60 mb-8">Đăng ký để bắt đầu học tập</p>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="text-sm text-white/60">Họ và tên</label>
            <input
              type="text"
              placeholder="Nhập họ và tên"
              className="w-full mt-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 transition"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-white/60">Email</label>
            <input
              type="email"
              placeholder="example@email.com"
              className="w-full mt-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-white/60">Mật khẩu</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full mt-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {message && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
        </form>

        <div className="text-center text-sm text-white/60 mt-6">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-amber-400 hover:underline">
            Đăng nhập
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

