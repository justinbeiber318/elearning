import { useEffect, useState } from "react";

export default function BackgroundGlow() {
  const [position, setPosition] = useState({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  });

  useEffect(() => {
    const move = (e) => {
      setPosition({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{
        background: `
          radial-gradient(
            500px at ${position.x}px ${position.y}px,
            rgba(59,130,246,0.16),
            transparent 70%
          )
        `,
      }}
    />
  );
}