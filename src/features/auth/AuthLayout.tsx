import type { ReactNode } from 'react'
import { AccessibilityQuickDialog } from '@/components/shared/AccessibilityQuickDialog'
import { RouteAnnouncer } from '@/components/shared/RouteAnnouncer'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'

interface AuthLayoutProps {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

export function AuthLayout({ title, subtitle, footer, children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#f3f6ff] px-4 py-10 text-foreground dark:bg-[#090e1a]">
      {/* Full-bleed Colorful Atmospheric Mesh Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-[130px] dark:bg-indigo-600/30" />
        <div className="absolute bottom-[-120px] -left-24 size-[420px] rounded-full bg-emerald-400/20 blur-[120px] dark:bg-emerald-500/20" />
        <div className="absolute top-1/3 -right-24 size-[400px] rounded-full bg-violet-500/20 blur-[120px] dark:bg-violet-500/25" />
        <div
          className="absolute inset-0 opacity-[0.3] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(99, 102, 241, 0.24) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <RouteAnnouncer />

      {/* Floating Minimal Theme & Accessibility Controls */}
      <div className="fixed right-4 top-4 z-20 flex items-center gap-0.5 rounded-xl border border-border/70 bg-card/80 p-0.5 shadow-xs backdrop-blur-md">
        <AccessibilityQuickDialog />
        <ThemeToggle />
      </div>

      {/* Centered Single-Column Focal Composition */}
      <main className="relative z-10 w-full max-w-[420px]">
        {/* Brand Identity Crown */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-500 text-white shadow-lg shadow-indigo-500/25">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
              <path
                d="M7 5.5V18.5M7 12L16.5 5.5M10.8 9.4L17.5 18.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="mt-3 text-base font-bold tracking-tight text-foreground">
            {APP_NAME}
          </p>
          <p className="text-xs text-muted-foreground">{APP_TAGLINE}</p>
        </div>

        {/* Sculptural Elevated Auth Card */}
        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card/95 shadow-2xl shadow-indigo-950/[0.06] backdrop-blur-xl dark:border-white/10 dark:bg-[#111827]/90 dark:shadow-black/50">
          {/* Colorful Top Accent Strip */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
          />

          <div className="p-6 sm:p-8">
            {/* Heading */}
            <div className="mb-6 text-center">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            </div>

            {/* Form Body */}
            {children}
          </div>

          {/* Clean Integrated Footer Switch */}
          <div className="border-t border-border/70 bg-muted/35 px-6 py-4 text-center text-xs text-muted-foreground">
            {footer}
          </div>
        </div>

        {/* Subtle Single-Line Reassurance */}
        <p className="mt-5 text-center text-[11px] text-muted-foreground">
          Data tersimpan aman di perangkat · Mendukung mode offline PWA · Rupiah (IDR)
        </p>
      </main>
    </div>
  )
}
