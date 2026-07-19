import type { ComponentProps } from 'react'

interface FrimeetBrandProps extends ComponentProps<'div'> {
  compact?: boolean
  inverse?: boolean
}

export function FrimeetBrand({ compact = false, inverse = false, className = '', ...props }: FrimeetBrandProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`} {...props}>
      <span
        className={`grid size-9 place-items-center rounded-xl ${inverse ? 'bg-white text-[#ff3d89]' : 'bg-gradient-to-br from-[#ff2f92] to-[#ff6a1a] text-white'} shadow-[0_10px_30px_-12px_rgba(255,47,146,.8)]`}
      >
        <svg viewBox="0 0 34 34" className="size-6" aria-hidden="true">
          <path d="M18.6 2.8 6.3 18.2h8.3l-1.5 13 14.6-17.4h-8.5l-.6-11Z" fill="currentColor" />
          <circle cx="24.5" cy="6.5" r="2.1" fill="currentColor" opacity=".7" />
        </svg>
      </span>
      {!compact && (
        <span className={`text-xl font-black tracking-[-0.06em] ${inverse ? 'text-white' : 'text-slate-950'}`}>
          FRIMEET
        </span>
      )}
    </div>
  )
}
