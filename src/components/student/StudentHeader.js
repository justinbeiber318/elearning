import { NavLink } from "react-router-dom";

export default function StudentHeader({ logo, menuItems = [], rightContent }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="text-xl font-bold text-white">{logo}</div>

        <nav className="hidden items-center gap-6 text-sm md:flex">
          {menuItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === "/student"}
              className={({ isActive }) =>
                `transition ${
                  isActive
                    ? "text-amber-400"
                    : "text-gray-300 hover:text-amber-400"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">{rightContent}</div>
      </div>
    </header>
  );
}