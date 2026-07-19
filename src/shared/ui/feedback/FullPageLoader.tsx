import { FrimeetBrand } from '../brand/FrimeetBrand'

export function FullPageLoader({ label = 'Cargando' }: { label?: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f7f7fb] px-6">
      <div className="flex flex-col items-center gap-6 text-center">
        <FrimeetBrand />
        <span className="relative block size-11" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border-[3px] border-slate-200" />
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-[#ff2f92]" />
        </span>
        <p className="text-sm font-semibold text-slate-500">{label}…</p>
      </div>
    </main>
  )
}
