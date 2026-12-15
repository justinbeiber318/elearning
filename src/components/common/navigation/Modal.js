export default function Modal({
  open,
  onClose,
  children
}) {

  if (!open) return null;

  return (
    <div className="
      fixed inset-0
      flex items-center justify-center
      bg-black/50
      backdrop-blur-sm
      z-50
    ">

      <div className="
        bg-[#020617]
        border border-white/10
        rounded-xl
        p-6
        w-[400px]
        relative
      ">

        <button
          onClick={onClose}
          className="
            absolute top-3 right-3
            text-gray-400 hover:text-white
          "
        >
          ✕
        </button>

        {children}

      </div>

    </div>
  );
}