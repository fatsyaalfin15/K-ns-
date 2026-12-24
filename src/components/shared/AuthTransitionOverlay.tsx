import { Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthTransitionStore } from '@/store/auth-transition.store'

export function AuthTransitionOverlay() {
  const visible = useAuthTransitionStore((s) => s.visible)
  const kind = useAuthTransitionStore((s) => s.kind)
  const phase = useAuthTransitionStore((s) => s.phase)
  const userName = useAuthTransitionStore((s) => s.userName)

  if (!visible) return null

  const firstName = userName.trim().split(/\s+/)[0] || 'Anda'
  const isDone = phase === 'done' || phase === 'exiting'
  const isExiting = phase === 'exiting'
  const isLogin = kind === 'login'

  const title = isLogin
    ? isDone
      ? `Selamat datang, ${firstName}!`
      : 'Menyiapkan ruang kerja...'
    : isDone
      ? 'Sesi ditutup dengan aman'
      : 'Mengakhiri sesi akun...'

  const subtitle = isLogin
    ? isDone
      ? 'Akses disetujui · Membuka Dashboard Karsa'
      : 'Memuat saldo, transaksi, dan aktivitas harian Anda'
    : isDone
      ? 'Data lokal tetap tersimpan aman di perangkat Anda'
      : 'Menyimpan perubahan lokal sebelum keluar'

  return (
    <div
      role="status"
      aria-live="assertive"
      className={cn(
        'fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#f3f6ff]/95 px-6 text-foreground backdrop-blur-xl transition-opacity duration-250 dark:bg-[#090e1a]/95',
        isExiting ? 'opacity-0' : 'opacity-100',
      )}
    >
      {/* Subtle Ambient Glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={cn(
            'absolute left-1/2 top-1/2 size-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] transition-colors duration-500',
            isDone && isLogin
              ? 'bg-emerald-500/25'
              : isDone && !isLogin
                ? 'bg-indigo-500/25'
                : 'bg-indigo-500/20',
          )}
        />
      </div>

      {/* Center Orbital Ring & Morphing Center Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex size-32 items-center justify-center">
          {/* Outer Indigo Orbital Ring */}
          <svg
            viewBox="0 0 128 128"
            className={cn(
              'absolute inset-0 size-full transition-all duration-300',
              isDone ? 'scale-95 opacity-25' : 'animate-orbit-cw opacity-100',
            )}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="karsaOrbitOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="60%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="url(#karsaOrbitOuter)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="240 130"
            />
            <circle cx="64" cy="6" r="4.2" fill="#6366f1" />
          </svg>

          {/* Inner Emerald Counter-Orbital Ring */}
          <svg
            viewBox="0 0 128 128"
            className={cn(
              'absolute inset-0 size-full transition-all duration-300',
              isDone ? 'scale-95 opacity-25' : 'animate-orbit-ccw opacity-100',
            )}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="karsaOrbitInner" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="60%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="64"
              cy="64"
              r="45"
              stroke="url(#karsaOrbitInner)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray="165 120"
            />
            <circle cx="64" cy="109" r="3.4" fill="#10b981" />
          </svg>

          {/* Center Emblem: Karsa Logo -> Checkmark (Login) / Lock (Logout) */}
          {!isDone ? (
            <div className="relative flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-500 text-white shadow-xl shadow-indigo-500/30">
              <svg viewBox="0 0 24 24" className="size-8" fill="none" aria-hidden="true">
                <path
                  d="M7 5.5V18.5M7 12L16.5 5.5M10.8 9.4L17.5 18.5"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ) : isLogin ? (
            <div className="animate-badge-pop relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-xl shadow-emerald-500/35">
              <svg
                viewBox="0 0 24 24"
                className="size-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 13l4.5 4.5L19 7.5" className="animate-check-draw" />
              </svg>
            </div>
          ) : (
            <div className="animate-badge-pop relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/35">
              <Lock className="size-7" />
            </div>
          )}
        </div>

        {/* Status Text */}
        <h2 className="mt-6 text-lg font-bold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-1.5 max-w-xs text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  )
}
