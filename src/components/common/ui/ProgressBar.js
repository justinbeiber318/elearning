export default function ProgressBar({
  value = 0,
  color = "from-amber-400 to-orange-500",
  showValue = false,
  size = "md",
  className = "",
}) {
  const sizes = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3",
  };

  return (
    <div className={`w-full ${className}`}>
      {/* label */}
      {showValue && (
        <div className="mb-2 flex justify-between text-xs text-slate-400">
          <span>Progress</span>
          <span>{value}%</span>
        </div>
      )}

      {/* background */}
      <div
        className={`w-full rounded-full bg-white/10 overflow-hidden ${sizes[size]}`}
      >
        {/* progress */}
        <div
          className={`
            h-full rounded-full
            bg-gradient-to-r ${color}
            shadow-[0_0_12px_rgba(251,191,36,0.6)]
            transition-all duration-700 ease-out
          `}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}