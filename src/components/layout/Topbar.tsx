import {
  Accessibility,
  CircleHelp,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Menu,
  MoreVertical,
  Search,
  WifiOff,
} from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AccessibilityQuickDialog } from '@/components/shared/AccessibilityQuickDialog'
import { LogoutConfirmDialog } from '@/components/shared/LogoutConfirmDialog'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { NAV_ITEMS } from '@/lib/constants'
import { formatDateLong } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { useAccessibilityStore } from '@/store/accessibility.store'
import { useOnboardingStore } from '@/store/onboarding.store'
import { usePwaStore } from '@/store/pwa.store'
import { useSecurityStore } from '@/store/security.store'
import { toast } from '@/store/toast.store'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

export function Topbar() {
  const { pathname } = useLocation()
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen)
  const setCommandOpen = useUiStore((s) => s.setCommandOpen)
  const privacyMode = useUiStore((s) => s.privacyMode)
  const togglePrivacyMode = useUiStore((s) => s.togglePrivacyMode)
  const startTour = useOnboardingStore((s) => s.startTour)
  const pinEnabled = useSecurityStore((s) => s.pinEnabled)
  const lockApp = useSecurityStore((s) => s.lockApp)
  const isOnline = usePwaStore((s) => s.isOnline)
  const isInstalled = usePwaStore((s) => s.isInstalled)
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt)
  const promptInstall = usePwaStore((s) => s.promptInstall)
  const hasActiveA11y = useAccessibilityStore(
    (s) =>
      s.fontScale !== 'normal' ||
      s.highContrast ||
      s.reducedMotion === 'reduce' ||
      s.largeTouchTargets ||
      s.extendedReadTime,
  )

  const [todayLabel] = useState(() => formatDateLong(new Date().toISOString()))
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false)
  const [mobileA11yOpen, setMobileA11yOpen] = useState(false)

  const activeNav =
    NAV_ITEMS.find((item) =>
      item.path === '/' ? pathname === '/' : pathname.startsWith(item.path),
    ) ?? NAV_ITEMS[0]

  const ActiveIcon = NAV_ICON_MAP[activeNav.id]
  const activeColor = getNavColor(activeNav.id)

  const handleTogglePrivacy = () => {
    const next = !privacyMode
    togglePrivacyMode()
    toast.info(next ? 'Mode privasi saldo aktif' : 'Nominal saldo ditampilkan kembali')
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-15 shrink-0 items-center justify-between gap-2 border-b border-border/80 bg-card/85 px-3 backdrop-blur-md sm:px-4 lg:px-6">
        {/* Left: Mobile trigger + Colored Active Icon + Page Title */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu navigasi"
          >
            <Menu className="size-4" />
          </Button>

          <div className="flex min-w-0 items-center gap-2">
            {ActiveIcon && (
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-lg',
                  activeColor.badgeBg,
                  activeColor.iconColor,
                )}
              >
                <ActiveIcon className="size-3.5" />
              </span>
            )}
            <h1 className="truncate text-sm font-semibold tracking-tight text-foreground">
              {activeNav.label}
            </h1>
          </div>
        </div>

        {/* Right: Clean compact actions on Mobile, full toolbar on Desktop */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:gap-2">
          {!isOnline && (
            <Badge variant="warning" className="gap-1">
              <WifiOff className="size-3" />
              <span className="hidden sm:inline">Offline</span>
            </Badge>
          )}

          {!isInstalled && deferredPrompt && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void promptInstall()}
              className="hidden sm:inline-flex h-8"
            >
              <Download className="size-3.5" />
              <span>Install</span>
            </Button>
          )}

          <span className="hidden md:inline-flex items-center rounded-lg bg-muted/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
            {todayLabel}
          </span>

          {/* Desktop-only utility icons (kept untouched for Web) */}
          <div className="hidden lg:flex items-center gap-1.5">
            <AccessibilityQuickDialog />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={startTour}
                  aria-label="Buka panduan penggunaan"
                >
                  <CircleHelp className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Panduan Penggunaan</TooltipContent>
            </Tooltip>
          </div>

          {/* Shared: Privacy Toggle (visible on both Mobile & Desktop) */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                data-tour="privacy-toggle"
                type="button"
                variant={privacyMode ? 'secondary' : 'ghost'}
                size="icon"
                onClick={handleTogglePrivacy}
                aria-label={
                  privacyMode ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'
                }
              >
                {privacyMode ? (
                  <EyeOff className="size-4 text-primary" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {privacyMode ? 'Tampilkan Nominal' : 'Sembunyikan Nominal'}
            </TooltipContent>
          </Tooltip>

          {/* Desktop-only Lock icon */}
          {pinEnabled && (
            <div className="hidden lg:block">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={lockApp}
                    aria-label="Kunci aplikasi sekarang"
                  >
                    <Lock className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Kunci Aplikasi</TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* Shared: Theme Toggle */}
          <ThemeToggle />

          {/* Desktop-only Logout button (far top-right) */}
          <div className="hidden lg:block">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setLogoutDialogOpen(true)}
                  aria-label="Keluar dari akun"
                  className="hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  <LogOut className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Keluar Akun</TooltipContent>
            </Tooltip>
          </div>

          {/* Mobile-only Clean Overflow Button (groups Search, Aksesibilitas, Panduan, Lock, Logout) */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileToolsOpen(true)}
            aria-label="Menu lainnya"
            className="relative lg:hidden"
          >
            <MoreVertical className="size-4" />
            {hasActiveA11y && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary"
              />
            )}
          </Button>
        </div>
      </header>

      {/* Mobile Quick Tools Menu Dialog */}
      <Dialog open={mobileToolsOpen} onOpenChange={setMobileToolsOpen}>
        <DialogContent className="max-w-xs p-4">
          <div className="mb-2">
            <DialogTitle className="text-sm font-bold">Menu Cepat</DialogTitle>
            <DialogDescription className="text-xs">
              Pintasan fitur &amp; pengaturan akun
            </DialogDescription>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false)
                setCommandOpen(true)
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                <Search className="size-4" />
              </span>
              <span>Pencarian Cepat</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false)
                setMobileA11yOpen(true)
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <Accessibility className="size-4" />
                </span>
                <span>Aksesibilitas</span>
              </span>
              {hasActiveA11y && (
                <Badge variant="secondary" className="text-[10px]">
                  Aktif
                </Badge>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false)
                startTour()
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400">
                <CircleHelp className="size-4" />
              </span>
              <span>Panduan Penggunaan</span>
            </button>

            {!isInstalled && deferredPrompt && (
              <button
                type="button"
                onClick={() => {
                  setMobileToolsOpen(false)
                  void promptInstall()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400">
                  <Download className="size-4" />
                </span>
                <span>Install Aplikasi</span>
              </button>
            )}

            {pinEnabled && (
              <button
                type="button"
                onClick={() => {
                  setMobileToolsOpen(false)
                  lockApp()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/12 text-violet-600 dark:text-violet-400">
                  <Lock className="size-4" />
                </span>
                <span>Kunci Aplikasi</span>
              </button>
            )}

            <div className="my-1.5 border-t border-border" />

            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false)
                setLogoutDialogOpen(true)
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-400">
                <LogOut className="size-4" />
              </span>
              <span>Keluar Akun</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <AccessibilityQuickDialog
        open={mobileA11yOpen}
        onOpenChange={setMobileA11yOpen}
        hideTrigger
      />

      <LogoutConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
      />
    </>
  )
}
