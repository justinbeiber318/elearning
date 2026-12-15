import { Link } from "react-router-dom";

export default function UserMenu({ open }) {

  if (!open) return null;

  return (
    <div
      className="
      absolute right-0 top-12
      w-44
      bg-[#020617]
      border border-white/10
      backdrop-blur
      rounded-xl
      shadow-xl
      p-3
      "
    >

      <Link
        to="/profile"
        className="block text-sm text-gray-300 hover:text-amber-400 py-2"
      >
        Thông tin cá nhân
      </Link>

      <Link
        to="/settings"
        className="block text-sm text-gray-300 hover:text-amber-400 py-2"
      >
        Cài đặt
      </Link>

      <div className="border-t border-white/10 my-2"></div>

      <button className="text-sm text-red-400 hover:text-red-300">
        Đăng xuất
      </button>

    </div>
  );
}