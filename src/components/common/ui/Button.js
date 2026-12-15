export default function Button({
  children,
  variant = "primary",
  className = "",
  as: Component = "button",
  ...props
}) {
  const styles = {
    primary:
      "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.4)] hover:scale-[1.05] hover:shadow-[0_15px_40px_rgba(59,130,246,0.6)]",

    outline:
      "border border-white/10 text-gray-300 bg-white/5 backdrop-blur hover:border-amber-400 hover:text-white hover:bg-white/10",

    secondary:
      "bg-white/5 border border-white/10 text-white hover:bg-white/10",

    danger:
      "bg-gradient-to-r from-red-500 to-pink-600 text-white hover:scale-[1.05]",
  };

  return (
    <Component
      className={`
        inline-flex items-center justify-center gap-2
        px-4 py-2
        rounded-lg
        text-sm
        font-semibold
        transition-all duration-300
        focus:outline-none focus:ring-2 focus:ring-amber-400/40
        ${styles[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </Component>
  );
}