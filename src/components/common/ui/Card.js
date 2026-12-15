export default function Card({
  children,
  className = "",
  ...props
}) {
  return (
    <div
      className={`
        relative rounded-2xl border border-white/10
        bg-gradient-to-br from-white/10 via-white/5 to-transparent
        p-6 backdrop-blur-xl
        shadow-[0_20px_60px_rgba(0,0,0,0.35)]
        transition duration-300
        hover:border-amber-400/30
        hover:shadow-[0_25px_80px_rgba(0,0,0,0.45)]
        ${className}
      `}
      {...props}
    >
      {/* glow */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}