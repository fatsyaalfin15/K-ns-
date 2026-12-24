import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckSquare,
  Compass,
  EyeOff,
  Plus,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth.store'
import { useAuthTransitionStore } from '@/store/auth-transition.store'
import { useOnboardingStore } from '@/store/onboarding.store'

interface TourStep {
  id: string
  target?: string
  mobileTarget?: string
  title: string
  description: string
  tip: string
  icon: typeof Sparkles
  iconBg: string
  preferPlacement?: 'bottom' | 'top' | 'right' | 'center'
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Selamat Datang di Karsa!',
    description:
      'Mari ikuti panduan singkat 6 langkah untuk mengenal cara mencatat transaksi, memantau grafik keuangan, hingga mengelola tugas & kebiasaan harian Anda.',
    tip: 'Panduan ini hanya memakan waktu sekitar 20 detik.',
    icon: Sparkles,
    iconBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    preferPlacement: 'center',
  },
  {
    id: 'quick-actions',
    target: 'quick-actions',
    title: 'Catat Transaksi & Tugas 1 Klik',
    description:
      'Gunakan tombol ini kapan saja untuk mencatat pemasukan, pengeluaran, melampirkan foto struk/PDF, atau menambah tugas baru.',
    tip: 'Nominal Rupiah otomatis terformat dengan chip cepat +25rb hingga +500rb.',
    icon: Plus,
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    preferPlacement: 'bottom',
  },
  {
    id: 'kpi-cards',
    target: 'kpi-cards',
    title: 'Ringkasan Keuangan Real-Time',
    description:
      'Lihat Total Saldo, Pemasukan, Pengeluaran, dan Tabungan Bersih bulan ini beserta perbandingan dari bulan lalu.',
    tip: 'Seluruh angka otomatis berubah setiap kali Anda menambah atau mengedit transaksi.',
    icon: Wallet,
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    preferPlacement: 'bottom',
  },
  {
    id: 'cashflow-chart',
    target: 'cashflow-chart',
    title: 'Grafik Arus Kas & Tabungan',
    description:
      'Pantau tren keuangan Anda dari bulan ke bulan. Klik tab "Tabungan" untuk melihat surplus bulanan, atau ubah rentang waktu antara 3B dan 6B.',
    tip: 'Arahkan kursor atau sentuh titik grafik untuk melihat detail angka Rupiah.',
    icon: BarChart3,
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
    preferPlacement: 'top',
  },
  {
    id: 'today-tasks',
    target: 'today-tasks',
    title: 'Checklist Tugas & Kebiasaan Harian',
    description:
      'Centang langsung tugas hari ini dari Dashboard agar progres harian terhitung otomatis. Anda juga bisa melakukan check-in kebiasaan harian di bawahnya.',
    tip: 'Gunakan halaman Tugas untuk mengaktifkan Focus Timer Pomodoro 25 menit.',
    icon: CheckSquare,
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    preferPlacement: 'top',
  },
  {
    id: 'sidebar-nav',
    target: 'sidebar-nav',
    mobileTarget: 'mobile-nav',
    title: 'Navigasi Semua Modul',
    description:
      'Jelajahi menu berwarna di sini untuk mengelola Transaksi, Tagihan, Alokasi Gaji, Anggaran, Wishlist, Target, Utang, Kalkulator, Tugas, Kalender, Kebiasaan, Jurnal, hingga Analitik.',
    tip: 'Tekan Ctrl+K kapan saja untuk melompat cepat ke halaman mana pun.',
    icon: Compass,
    iconBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
    preferPlacement: 'right',
  },
  {
    id: 'privacy-toggle',
    target: 'privacy-toggle',
    title: 'Mode Privasi Saldo & Keamanan',
    description:
      'Klik ikon mata ini untuk menyembunyikan seluruh nominal saldo menjadi Rp •••••• saat berada di tempat umum. Anda juga bisa mengaktifkan Kunci PIN di Pengaturan.',
    tip: 'Anda siap menggunakan Karsa! Panduan bisa diulang kapan saja dari tombol (?) di atas.',
    icon: EyeOff,
    iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    preferPlacement: 'bottom',
  },
]

interface RectBox {
  top: number
  left: number
  width: number
  height: number
}

function PointingHandBadge({
  direction,
  style,
}: {
  direction: 'up' | 'down' | 'left'
  style: React.CSSProperties
}) {
  const rotationClass =
    direction === 'up'
      ? 'rotate-0'
      : direction === 'down'
        ? 'rotate-180'
        : '-rotate-90'

  const animClass =
    direction === 'up'
      ? 'animate-tour-up'
      : direction === 'down'
        ? 'animate-tour-down'
        : 'animate-tour-left'

  return (
    <div
      style={style}
      aria-hidden="true"
      className="pointer-events-none fixed z-[82] -translate-x-1/2 -translate-y-1/2"
    >
      <div className={cn('relative flex items-center justify-center', animClass)}>
        {/* Soft pulse halo */}
        <span className="absolute size-12 rounded-full bg-amber-400/35 blur-md" />
        {/* Crisp stylized pointing finger SVG */}
        <div className="relative flex size-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-xl shadow-orange-500/40">
          <svg
            viewBox="0 0 24 24"
            className={cn('size-5.5', rotationClass)}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v9" />
            <path d="M9.5 6.5 12 3l2.5 3.5" />
            <path d="M8 13v-1a1.5 1.5 0 0 1 3 0v1" />
            <path d="M11 12.5v-1a1.5 1.5 0 0 1 3 0V13" />
            <path d="M14 13v-.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-2a1.5 1.5 0 0 1 2-1.4" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export function OnboardingTour() {
  const isActive = useOnboardingStore((s) => s.isActive)
  const currentStep = useOnboardingStore((s) => s.currentStep)
  const startIfFirstTime = useOnboardingStore((s) => s.startIfFirstTime)
  const nextStep = useOnboardingStore((s) => s.nextStep)
  const prevStep = useOnboardingStore((s) => s.prevStep)
  const finishTour = useOnboardingStore((s) => s.finishTour)
  const setStep = useOnboardingStore((s) => s.setStep)

  const sessionUser = useAuthStore((s) => s.session?.user)
  const authTransitionVisible = useAuthTransitionStore((s) => s.visible)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const [targetRect, setTargetRect] = useState<RectBox | null>(null)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))

  // Automatically trigger tour on very first entry once login transition completes
  useEffect(() => {
    if (!sessionUser?.id || authTransitionVisible) return
    const timer = setTimeout(() => {
      startIfFirstTime(sessionUser.id)
    }, 450)
    return () => clearTimeout(timer)
  }, [sessionUser?.id, authTransitionVisible, startIfFirstTime])

  // Ensure we are on Dashboard ('/') when tour starts
  useEffect(() => {
    if (isActive && pathname !== '/') {
      navigate('/', { replace: false })
    }
  }, [isActive, pathname, navigate])

  const step = TOUR_STEPS[currentStep] ?? TOUR_STEPS[0]

  const measureTarget = useCallback(
    (scrollIntoView: boolean) => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })

      if (!step.target) {
        setTargetRect(null)
        return
      }

      const isMobile = window.innerWidth < 1024
      const selectorKey = isMobile && step.mobileTarget ? step.mobileTarget : step.target
      const el = document.querySelector<HTMLElement>(`[data-tour="${selectorKey}"]`)

      if (!el) {
        setTargetRect(null)
        return
      }

      const rect = el.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setTargetRect(null)
        return
      }

      if (scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      }

      const updated = el.getBoundingClientRect()
      setTargetRect({
        top: updated.top,
        left: updated.left,
        width: updated.width,
        height: updated.height,
      })
    },
    [step.target, step.mobileTarget],
  )

  useEffect(() => {
    if (!isActive) return

    const initialTimer = setTimeout(() => measureTarget(true), 80)
    const settleTimer = setTimeout(() => measureTarget(false), 420)

    const onViewportChange = () => measureTarget(false)
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, true)

    return () => {
      clearTimeout(initialTimer)
      clearTimeout(settleTimer)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('scroll', onViewportChange, true)
    }
  }, [isActive, currentStep, pathname, measureTarget])

  // Keyboard shortcuts while tour is open
  useEffect(() => {
    if (!isActive) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishTour(sessionUser?.id)
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault()
        nextStep(TOUR_STEPS.length, sessionUser?.id)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevStep()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isActive, finishTour, nextStep, prevStep, sessionUser?.id])

  if (!isActive) return null

  const Icon = step.icon
  const isFirst = currentStep === 0
  const isLast = currentStep === TOUR_STEPS.length - 1

  const pad = 8
  const cardWidth = Math.min(360, viewport.w - 32)
  const approxCardHeight = 250

  // Compute smart spotlight, pointing-hand, and popover card coordinates
  let cardStyle: React.CSSProperties = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: cardWidth,
  }
  let pointerConfig: {
    direction: 'up' | 'down' | 'left'
    style: React.CSSProperties
  } | null = null

  if (targetRect) {
    const spotTop = Math.max(8, targetRect.top - pad)
    const spotLeft = Math.max(8, targetRect.left - pad)
    const spotRight = Math.min(viewport.w - 8, targetRect.left + targetRect.width + pad)
    const spotBottom = Math.min(viewport.h - 8, targetRect.top + targetRect.height + pad)
    const spotCenterX = (spotLeft + spotRight) / 2
    const spotCenterY = (spotTop + spotBottom) / 2

    const spaceBelow = viewport.h - spotBottom
    const spaceAbove = spotTop
    const spaceRight = viewport.w - spotRight

    const clampLeft = (ideal: number) =>
      Math.max(16, Math.min(viewport.w - cardWidth - 16, ideal))
    const clampTop = (ideal: number) =>
      Math.max(16, Math.min(viewport.h - approxCardHeight - 16, ideal))

    if (step.preferPlacement === 'right' && spaceRight >= cardWidth + 44) {
      cardStyle = {
        top: clampTop(spotCenterY - approxCardHeight / 2),
        left: spotRight + 40,
        width: cardWidth,
      }
      pointerConfig = {
        direction: 'left',
        style: {
          top: Math.max(40, Math.min(viewport.h - 40, spotCenterY)),
          left: spotRight + 18,
        },
      }
    } else if (
      (step.preferPlacement === 'top' && spaceAbove >= approxCardHeight + 48) ||
      (spaceBelow < approxCardHeight + 48 && spaceAbove > spaceBelow)
    ) {
      cardStyle = {
        top: Math.max(16, spotTop - approxCardHeight - 36),
        left: clampLeft(spotCenterX - cardWidth / 2),
        width: cardWidth,
      }
      pointerConfig = {
        direction: 'down',
        style: {
          top: Math.max(28, spotTop - 18),
          left: Math.max(32, Math.min(viewport.w - 32, spotCenterX)),
        },
      }
    } else {
      cardStyle = {
        top: clampTop(spotBottom + 38),
        left: clampLeft(spotCenterX - cardWidth / 2),
        width: cardWidth,
      }
      pointerConfig = {
        direction: 'up',
        style: {
          top: Math.min(viewport.h - 28, spotBottom + 18),
          left: Math.max(32, Math.min(viewport.w - 32, spotCenterX)),
        },
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan penggunaan Karsa"
      className="fixed inset-0 z-[80]"
    >
      {/* Dimmed Backdrop (when center step with no spotlight target) */}
      {!targetRect ? (
        <div
          className="fixed inset-0 bg-[#090e1a]/65 backdrop-blur-[2px] transition-opacity"
          onClick={() => finishTour(sessionUser?.id)}
        />
      ) : (
        <>
          {/* Click-blocker overlay */}
          <div className="fixed inset-0" />
          {/* Illuminated Spotlight Cutout */}
          <div
            style={{
              top: Math.max(4, targetRect.top - pad),
              left: Math.max(4, targetRect.left - pad),
              width: targetRect.width + pad * 2,
              height: targetRect.height + pad * 2,
              boxShadow: '0 0 0 9999px rgba(9, 14, 26, 0.64)',
            }}
            className="pointer-events-none fixed z-[80] rounded-2xl ring-2 ring-indigo-400 ring-offset-2 ring-offset-transparent transition-all duration-300 ease-out"
          />
        </>
      )}

      {/* Animated Pointing Finger */}
      {pointerConfig && (
        <PointingHandBadge
          direction={pointerConfig.direction}
          style={pointerConfig.style}
        />
      )}

      {/* Explanation Popover Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="karsa-tour-step-title"
        style={cardStyle}
        className="fixed z-[85] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl transition-all duration-300 ease-out dark:border-white/15"
      >
        {/* Colorful Top Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

        <div className="p-5">
          {/* Header: Step Counter + Close */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-xl',
                  step.iconBg,
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary num-tabular">
                Langkah {currentStep + 1} / {TOUR_STEPS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => finishTour(sessionUser?.id)}
              aria-label="Tutup panduan"
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Content */}
          <h3
            id="karsa-tour-step-title"
            className="mt-3 text-base font-bold tracking-tight text-foreground"
          >
            {step.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {step.description}
          </p>

          <div className="mt-3 rounded-xl border border-border/80 bg-muted/40 px-3 py-2 text-[11px] text-foreground/85">
            <span className="font-semibold text-primary">Tips: </span>
            {step.tip}
          </div>

          {/* Step Dots */}
          <div className="mt-4 flex items-center justify-center gap-1.5">
            {TOUR_STEPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(idx)}
                aria-label={`Ke langkah ${idx + 1}`}
                className={cn(
                  'h-1.5 rounded-full transition-all cursor-pointer',
                  idx === currentStep
                    ? 'w-6 bg-primary'
                    : idx < currentStep
                      ? 'w-2 bg-primary/40'
                      : 'w-2 bg-border',
                )}
              />
            ))}
          </div>

          {/* Footer Actions */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3.5">
            <button
              type="button"
              onClick={() => finishTour(sessionUser?.id)}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              Lewati
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={prevStep}
                  className="h-8 text-xs"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Kembali</span>
                </Button>
              )}

              <Button
                type="button"
                size="sm"
                onClick={() => nextStep(TOUR_STEPS.length, sessionUser?.id)}
                className="h-8 bg-gradient-to-r from-indigo-600 to-violet-600 text-xs font-semibold text-white hover:opacity-95"
              >
                <span>{isLast ? 'Mulai Gunakan' : 'Lanjut'}</span>
                {!isLast && <ArrowRight className="size-3.5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
