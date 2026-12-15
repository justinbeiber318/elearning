export default function Input({
  className = "",
  rounded = "full",
  ...props
}) {
  const radius = {
    full: "rounded-full",
    md: "rounded-md",
    lg: "rounded-lg",
  };

  return (
    <input
      className={`
        w-full
        bg-white/5
        border border-white/10
        text-white
        placeholder-gray-400

        px-4 py-2
        text-sm

        ${radius[rounded]}

        backdrop-blur-md
        transition-all duration-300

        hover:border-white/20

        focus:outline-none
        focus:border-amber-400
        focus:ring-2 focus:ring-amber-400/20

        disabled:opacity-50
        disabled:cursor-not-allowed

        ${className}
      `}
      {...props}
    />
  );
}