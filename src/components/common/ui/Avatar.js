export default function Avatar({ src, size = 36 }) {
  return (
    <img
      src={src}
      alt="avatar"
      style={{ width: size, height: size }}
      className="
        rounded-full
        border border-white/10
        hover:border-amber-400
        transition
      "
    />
  );
}