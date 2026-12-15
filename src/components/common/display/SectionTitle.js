export default function SectionTitle({
  title,
  subtitle
}) {
  return (
    <div className="text-center mb-16">

      <h2 className="text-4xl font-bold text-white mb-4">
        {title}
      </h2>

      {subtitle && (
        <p className="text-gray-400 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}

    </div>
  );
}