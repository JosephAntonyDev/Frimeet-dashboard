export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Cargando dashboard">
      <div className="h-64 rounded-[30px] bg-slate-200/70" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="h-40 rounded-[24px] bg-slate-200/70" />)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.45fr_.85fr]">
        <div className="h-[420px] rounded-[26px] bg-slate-200/70" />
        <div className="h-[420px] rounded-[26px] bg-slate-200/70" />
      </div>
    </div>
  )
}
