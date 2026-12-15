export default function Grid({
  children,
  cols = 3
}) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4"
  };

  return (
    <div
      className={`grid ${gridCols[cols]} gap-8`}
    >
      {children}
    </div>
  );
}