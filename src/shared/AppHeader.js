import React from "react";

export default function AppHeader({
  logo,
  menuItems = [],
  rightContent,
}) {
  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* logo */}
        <div className="text-xl font-bold">
          {logo}
        </div>

        {/* menu */}
        <nav className="flex gap-6">
          {menuItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-gray-700 hover:text-black"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* right side */}
        <div className="flex items-center gap-4">
          {rightContent}
        </div>

      </div>
    </header>
  );
}