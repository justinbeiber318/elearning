import { useState } from "react";

export default function Tabs({ tabs }) {
  const [active, setActive] = useState(0);

  return (
    <div>

      <div className="flex gap-6 border-b border-white/10 mb-6">

        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActive(index)}
            className={`
              pb-2 text-sm transition
              ${
                active === index
                  ? "text-amber-400 border-b border-amber-400"
                  : "text-gray-400 hover:text-amber-400"
              }
            `}
          >
            {tab.label}
          </button>
        ))}

      </div>

      <div>
        {tabs[active].content}
      </div>

    </div>
  );
}