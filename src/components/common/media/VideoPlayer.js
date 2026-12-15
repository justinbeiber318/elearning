export default function VideoPlayer({ src }) {
  return (
    <div className="
      bg-black
      rounded-xl
      overflow-hidden
      border border-white/10
    ">

      <video
        controls
        className="w-full"
        src={src}
      />

    </div>
  );
}