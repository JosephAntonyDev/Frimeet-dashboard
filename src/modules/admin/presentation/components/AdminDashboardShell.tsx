import { useState, type PropsWithChildren } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Bell, ClipboardCheck, FileWarning, LayoutDashboard, LifeBuoy, LogOut,
  Menu, PanelLeftClose, Search, ShieldCheck, X,
} from 'lucide-react'
import { FrimeetBrand } from '../../../../shared/ui/brand/FrimeetBrand'
import { useAuth } from '../../../auth/presentation/useAuth'

const navigation = [
  { label: 'Resumen', icon: LayoutDashboard, to: '/admin', end: true },
  { label: 'Reportes', icon: FileWarning, to: '/admin/reportes' },
  { label: 'Reclamos de negocio', icon: ClipboardCheck, to: '/admin/reclamaciones' },
  { label: 'Solicitudes adicionales', icon: LifeBuoy, to: '/admin/solicitudes' },
]

export function AdminDashboardShell({ children }: PropsWithChildren) {
  const { session, logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const displayName = session.user.fullName || session.user.username

  const sidebar = (
    <>
      <div className={`flex h-20 items-center border-b border-white/8 px-5 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <FrimeetBrand inverse compact={collapsed} />
        {!collapsed && (
          <button type="button" onClick={() => setCollapsed(true)} className="hidden rounded-xl p-2 text-white/40 transition hover:bg-white/10 hover:text-white lg:block" aria-label="Contraer menú">
            <PanelLeftClose className="size-5" />
          </button>
        )}
      </div>

      <div className={`mx-3 mt-5 rounded-2xl border border-[#ff4a96]/20 bg-[#ff4a96]/10 p-3 ${collapsed ? 'grid place-items-center' : ''}`}>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#ff2f92] to-[#ff6a1a] text-white"><ShieldCheck className="size-4" /></span>
        {!collapsed && <div className="mt-3"><p className="text-xs font-black text-white">Centro de control</p><p className="mt-1 text-[11px] leading-4 text-white/45">Moderación y salud de Frimeet</p></div>}
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Navegación administrativa">
        {navigation.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm font-bold transition ${isActive ? 'bg-white text-slate-950 shadow-sm' : 'text-white/50 hover:bg-white/8 hover:text-white'} ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="size-5 shrink-0" /> {!collapsed && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/8 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-2xl border border-white/8 bg-white/[.04] p-4">
            <p className="text-xs font-extrabold text-white">¿Algo no cuadra?</p>
            <p className="mt-1 text-[11px] leading-5 text-white/45">Conserva evidencia antes de aplicar una acción irreversible.</p>
          </div>
        )}
        <button type="button" onClick={logout} className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/45 transition hover:bg-red-500/10 hover:text-red-300 ${collapsed ? 'justify-center' : ''}`}>
          <LogOut className="size-5" /> {!collapsed && 'Cerrar sesión'}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-dvh bg-[#f4f5f8] text-slate-950">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden bg-[#100d16] transition-[width] duration-300 lg:flex lg:flex-col ${collapsed ? 'w-[84px]' : 'w-[260px]'}`}>{sidebar}</aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} aria-label="Cerrar menú" />
          <aside className="relative flex h-full w-[min(88vw,320px)] flex-col bg-[#100d16] shadow-2xl">
            <button type="button" onClick={() => setDrawerOpen(false)} className="absolute right-4 top-5 z-10 rounded-xl p-2 text-white/45 hover:bg-white/10" aria-label="Cerrar menú"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[84px]' : 'lg:pl-[260px]'}`}>
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Abrir menú"><Menu className="size-6" /></button>
            {collapsed && <button type="button" onClick={() => setCollapsed(false)} className="hidden rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:block" aria-label="Expandir menú"><Menu className="size-5" /></button>}
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#f72f85]">Administración</p>
              <p className="truncate text-sm font-black text-slate-900 sm:text-base">Frimeet en tiempo real</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="hidden h-10 w-64 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 lg:flex">
              <Search className="size-4 text-slate-400" /><input className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Buscar en el panel" />
            </label>
            <button type="button" className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500" aria-label="Notificaciones"><Bell className="size-5" /><span className="absolute right-2 top-2 size-2 rounded-full bg-[#ff2f92] ring-2 ring-white" /></button>
            <div className="ml-1 grid size-10 place-items-center overflow-hidden rounded-full bg-slate-950 text-sm font-black text-white ring-2 ring-white shadow-sm" title={displayName}>
              {session.user.avatarUrl ? <img src={session.user.avatarUrl} alt={displayName} className="size-full object-cover" /> : displayName.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-9 xl:p-11">{children}</main>
      </div>
    </div>
  )
}
