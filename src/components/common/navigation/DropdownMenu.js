export default function DropdownMenu({
  open,
  children
}) {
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
      {children}
    </div>
  );
}