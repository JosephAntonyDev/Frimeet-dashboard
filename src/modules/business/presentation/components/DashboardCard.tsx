import type { PropsWithChildren, ReactNode } from 'react'

interface DashboardCardProps extends PropsWithChildren {
  title?: string
  eyebrow?: string
  action?: ReactNode
  className?: string
  id?: string
}

export function DashboardCard({ title, eyebrow, action, className = '', id, children }: DashboardCardProps) {
  return (
    <section id={id} className={`rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_14px_42px_-34px_rgba(25,17,43,.4)] sm:p-6 ${className}`}>
      {(title || action) && (
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            {eyebrow && <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#f73586]">{eyebrow}</p>}
            {title && <h2 className="text-lg font-black tracking-[-0.025em] text-slate-950 sm:text-xl">{title}</h2>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}
