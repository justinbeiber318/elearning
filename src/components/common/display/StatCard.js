import Card from "../ui/Card";

export default function StatCard({ title, label, value, icon }) {
  const displayTitle = title ?? label ?? "";
  return (
    <Card className="relative overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl transition duration-300 hover:border-amber-400/40 hover:bg-white/10">
      
      {/* glow background */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl" />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-medium text-slate-400">
            {displayTitle}
          </p>

          <h3 className="text-4xl font-bold tracking-tight text-white">
            {value}
          </h3>
        </div>

        {icon ? (
          <div className="mt-1 text-amber-300/90">
            {icon}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
