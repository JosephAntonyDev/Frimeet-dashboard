import { useState, type PropsWithChildren } from 'react'
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  Plus,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { FrimeetBrand } from '../ui/brand/FrimeetBrand'
import { useAuth } from '../../modules/auth/presentation/useAuth'

interface DashboardShellProps extends PropsWithChildren {
  activePlaceName?: string
  activePlaceImage?: string | null
}

const navigation = [
  { label: 'Resumen', icon: LayoutDashboard, href: '#resumen' },
  { label: 'Analítica', icon: BarChart3, href: '#analitica' },
  { label: 'Reseñas', icon: MessageSquareText, href: '#resenas' },
  { label: 'Mi negocio', icon: Building2, href: '#negocio' },
]

export function DashboardShell({ children, activePlaceName, activePlaceImage }: DashboardShellProps) {
  const { session, logout } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const displayName = session.user.fullName || session.user.username

  function closeDrawer() {
    setDrawerOpen(false)
  }

  const sidebar = (
    <>
      <div className={`flex h-20 items-center border-b border-slate-100 px-5 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        <FrimeetBrand compact={collapsed} />
        {!collapsed && (
          <button type="button" onClick={() => setCollapsed(true)} className="hidden rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:block" aria-label="Contraer menú">
            <PanelLeftClose className="size-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-6" aria-label="Navegación principal">
        {navigation.map((item, index) => {
          const Icon = item.icon
          return (
            <a key={item.label} href={item.href} onClick={closeDrawer} className={`group flex h-12 items-center gap-3 rounded-2xl px-3 text-sm font-bold transition ${index === 0 ? 'bg-[#fff0f6] text-[#f72f85]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'} ${collapsed ? 'justify-center' : ''}`} title={collapsed ? item.label : undefined}>
              <Icon className="size-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </a>
          )
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-2xl bg-gradient-to-br from-slate-950 to-[#251c2e] p-4 text-white">
            <span className="mb-3 grid size-9 place-items-center rounded-xl bg-white/10"><Sparkles className="size-4 text-[#ff7ab3]" /></span>
            <p className="text-sm font-extrabold">Haz crecer tu lugar</p>
            <p className="mt-1 text-xs leading-5 text-white/55">Pronto tendrás más herramientas para tu negocio.</p>
          </div>
        )}
        <button type="button" onClick={logout} className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-600 ${collapsed ? 'justify-center' : ''}`} title={collapsed ? 'Cerrar sesión' : undefined}>
          <LogOut className="size-5" /> {!collapsed && 'Cerrar sesión'}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-dvh bg-[#f6f6fa] text-slate-950">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200/70 bg-white transition-[width] duration-300 lg:flex lg:flex-col ${collapsed ? 'w-[84px]' : 'w-[244px]'}`}>
        {sidebar}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm" onClick={closeDrawer} aria-label="Cerrar menú" />
          <aside className="relative flex h-full w-[min(82vw,300px)] flex-col bg-white shadow-2xl">
            <button type="button" onClick={closeDrawer} className="absolute right-4 top-5 z-10 rounded-xl p-2 text-slate-400 hover:bg-slate-100" aria-label="Cerrar menú"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[84px]' : 'lg:pl-[244px]'}`}>
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Abrir menú"><Menu className="size-6" /></button>
            {collapsed && (
              <button type="button" onClick={() => setCollapsed(false)} className="hidden rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:block" aria-label="Expandir menú"><Menu className="size-5" /></button>
            )}
            <button type="button" className="flex min-w-0 items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-slate-50">
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-[#ff2f92] to-[#ff6a1a] text-white shadow-sm">
                {activePlaceImage ? <img src={activePlaceImage} alt="" className="size-full object-cover" /> : <Building2 className="size-5" />}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block text-[11px] font-bold uppercase tracking-[.12em] text-slate-400">Negocio activo</span>
                <span className="block max-w-44 truncate text-sm font-extrabold">{activePlaceName || 'Mi negocio'}</span>
              </span>
              <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button type="button" className="hidden h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800 sm:flex">
              <Plus className="size-4" /> Crear
            </button>
            <button type="button" className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900" aria-label="Notificaciones">
              <Bell className="size-5" />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-[#ff2f92] ring-2 ring-white" />
            </button>
            <button type="button" className="hidden size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900 sm:grid" aria-label="Ajustes"><Settings className="size-5" /></button>
            <div className="ml-1 size-10 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white shadow-sm" title={displayName}>
              {session.user.avatarUrl ? (
                <img src={session.user.avatarUrl} alt={displayName} className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center bg-slate-950 text-sm font-black text-white">{displayName.slice(0, 1).toUpperCase()}</span>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1540px] p-4 sm:p-7 lg:p-9 xl:p-11">{children}</main>
      </div>
    </div>
  )
}
