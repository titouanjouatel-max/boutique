export default function KpiCard({ label, value, icon: Icon, suffix }) {
  return (
    <div className="bg-card border rounded-2xl p-5 relative overflow-hidden hover:border-primary/30 transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-8 translate-x-8" />
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-3xl font-black tracking-tight">
            {value}
            {suffix && <span className="text-lg font-bold text-primary ml-0.5">{suffix}</span>}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
