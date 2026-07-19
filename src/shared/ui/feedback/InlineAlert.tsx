import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

interface InlineAlertProps {
  tone?: 'info' | 'error' | 'success'
  title: string
  description?: string
  onDismiss?: () => void
}

const styles = {
  info: 'border-blue-200 bg-blue-50 text-blue-950',
  error: 'border-red-200 bg-red-50 text-red-950',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-950',
}

const icons = { info: Info, error: AlertCircle, success: CheckCircle2 }

export function InlineAlert({ tone = 'info', title, description, onDismiss }: InlineAlertProps) {
  const Icon = icons[tone]
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{title}</p>
        {description && <p className="mt-1 text-sm leading-5 opacity-75">{description}</p>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100" aria-label="Cerrar aviso">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
