import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Store } from 'lucide-react'
import { ApiError } from '../../../shared/api/httpClient'
import { FrimeetBrand } from '../../../shared/ui/brand/FrimeetBrand'
import { InlineAlert } from '../../../shared/ui/feedback/InlineAlert'
import { useAuth } from './useAuth'

export function LoginPage() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Escribe tu correo y contraseña para continuar.')
      return
    }

    setSubmitting(true)
    try {
      await login({ email: email.trim().toLowerCase(), password })
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'No fue posible iniciar sesión.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-dvh bg-[#f8f8fc] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-[1480px] overflow-hidden rounded-[30px] border border-white bg-white shadow-[0_32px_100px_-44px_rgba(31,22,54,.35)] sm:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[1.08fr_.92fr]">
        <section className="relative hidden overflow-hidden bg-[#17121d] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div className="absolute -left-24 top-20 size-80 rounded-full bg-[#ff2f92]/30 blur-[90px]" />
          <div className="absolute -bottom-20 right-0 size-96 rounded-full bg-[#ff6a1a]/25 blur-[100px]" />
          <div className="absolute right-20 top-24 size-40 rounded-full bg-[#a9f520]/15 blur-[70px]" />

          <FrimeetBrand inverse className="relative z-10" />

          <div className="relative z-10 max-w-xl py-14">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 backdrop-blur">
              <Store className="size-4 text-[#ff83b8]" /> Tu negocio, más cerca de su comunidad
            </span>
            <h1 className="max-w-lg text-5xl font-black leading-[.96] tracking-[-0.055em] xl:text-7xl">
              Convierte cada visita en una oportunidad.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-white/60">
              Visualiza el crecimiento de tu lugar, entiende a tus visitantes y mantén tu presencia en Frimeet desde un solo espacio.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-4">
            <div className="rounded-3xl border border-white/10 bg-white/[.07] p-5 backdrop-blur-xl">
              <ShieldCheck className="mb-4 size-6 text-[#a9f520]" />
              <p className="font-bold">Acceso protegido</p>
              <p className="mt-1 text-sm text-white/50">Solo negocios verificados y administradores.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[.07] p-5 backdrop-blur-xl">
              <span className="mb-4 block text-3xl font-black text-[#ff83b8]">24/7</span>
              <p className="font-bold">Tu negocio al día</p>
              <p className="mt-1 text-sm text-white/50">Consulta tu información cuando la necesites.</p>
            </div>
          </div>
        </section>

        <section className="flex min-h-full items-center justify-center px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
          <div className="w-full max-w-md">
            <FrimeetBrand className="mb-14 lg:hidden" />
            <div className="mb-9">
              <span className="text-sm font-bold uppercase tracking-[.18em] text-[#ff3c89]">Panel de control</span>
              <h2 className="mt-3 text-4xl font-black tracking-[-0.045em] text-slate-950 sm:text-5xl">Qué gusto verte.</h2>
              <p className="mt-4 text-base leading-7 text-slate-500">Inicia sesión con la cuenta de negocio o administración que usas en Frimeet.</p>
            </div>

            {error && <div className="mb-6"><InlineAlert tone="error" title={error} /></div>}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">Correo electrónico</span>
                <span className="group flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 transition focus-within:border-[#ff4c88] focus-within:ring-4 focus-within:ring-[#ff4c88]/10">
                  <Mail className="size-5 text-slate-400 transition group-focus-within:text-[#ff4c88]" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="negocio@frimeet.com"
                    className="min-w-0 flex-1 border-0 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">Contraseña</span>
                <span className="group flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 transition focus-within:border-[#ff4c88] focus-within:ring-4 focus-within:ring-[#ff4c88]/10">
                  <LockKeyhole className="size-5 text-slate-400 transition group-focus-within:text-[#ff4c88]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Tu contraseña"
                    className="min-w-0 flex-1 border-0 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400"
                  />
                  <button type="button" onClick={() => setShowPassword((current) => !current)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="group mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff2f92] via-[#ff465f] to-[#ff6a1a] px-6 text-base font-extrabold text-white shadow-[0_18px_40px_-18px_rgba(255,47,146,.75)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-18px_rgba(255,47,146,.9)] disabled:pointer-events-none disabled:opacity-70"
              >
                {submitting ? (
                  <><span className="size-5 animate-spin rounded-full border-2 border-white/35 border-t-white" /> Verificando</>
                ) : (
                  <>Entrar al dashboard <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" /></>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm leading-6 text-slate-400">
              ¿Aún no tienes una cuenta de negocio? Conviértela y reclama tu lugar desde la app móvil de Frimeet.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
