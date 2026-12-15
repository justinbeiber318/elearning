import { Link } from "react-router-dom";
import { useState } from "react";

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const categories = [
    {
      title: "Lập trình Web",
      items: ["HTML CSS", "JavaScript", "ReactJS"],
    },
    {
      title: "Lập trình Backend",
      items: ["PHP", "Node.js", "Java"],
    },
    {
      title: "Ngôn ngữ lập trình",
      items: ["C++", "Java", "Python"],
    },
    {
      title: "Kỹ năng nâng cao",
      items: ["Git GitHub", "Database", "API"],
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/95 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* LOGO */}
        <Link to="/" className="text-xl font-bold text-white">
          UniLearn
        </Link>

        {/* CATEGORIES */}
        <div
          className="relative hidden md:block"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
                  >
          <button className="text-sm text-gray-300 hover:text-amber-400 transition">
            Các danh mục
          </button>

          {open && (
            <div className="absolute left-0 top-10 w-[650px] bg-[#020617] border border-white/10 backdrop-blur rounded-2xl shadow-2xl p-6 grid grid-cols-4 gap-6">

              {categories.map((cat) => (
                <div key={cat.title}>
                  <h4 className="text-white font-semibold mb-3">
                    {cat.title}
                  </h4>

                  <ul className="space-y-2">
                    {cat.items.map((item) => (
                      <li
                        key={item}
                        className="text-gray-400 hover:text-amber-400 cursor-pointer transition"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

            </div>
          )}
        </div>

        {/* SEARCH */}
        <div className="hidden md:flex items-center relative">
          <input
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
            placeholder="Tìm khóa học..."
            className={`transition-all duration-300 bg-white/5 border border-white/10 text-white placeholder-gray-400 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-amber-400 ${
              searchOpen ? "w-64" : "w-40"
            }`}
          />
        </div>

        {/* NAV */}
        <nav className="hidden md:flex items-center gap-6 text-sm">

          <Link
            to="/courses"
            className="text-gray-300 hover:text-amber-400 transition"
          >
            Khóa học
          </Link>

          <Link
            to="/teach"
            className="text-gray-300 hover:text-amber-400 transition"
          >
            Trở thành giảng viên
          </Link>

        </nav>

        {/* RIGHT */}
        <div className="flex items-center gap-4">

          <Link
            to="/cart"
            className="text-lg text-gray-300 hover:text-amber-400"
          >
            🛒
          </Link>

          <Link
            to="/login"
            className="border border-white/10 px-4 py-2 rounded-lg text-sm text-gray-300 hover:border-amber-400 hover:text-white transition"
          >
            Đăng nhập
          </Link>

          <Link
            to="/register"
            className="bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 rounded-lg text-sm font-semibold hover:scale-[1.05] transition"
          >
            Đăng ký
          </Link>

        </div>

      </div>
    </header>
  );
}