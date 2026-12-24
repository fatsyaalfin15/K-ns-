import {
  CircleHelp,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Menu,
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { NAV_ITEMS } from '@/lib/constants'
import { formatDateLong } from '@/lib/formatters'
import { cn } from '@/lib/utils'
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
  const [todayLabel] = useState(() => formatDateLong(new Date().toISOString()))
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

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
    <header className="sticky top-0 z-30 flex h-15 shrink-0 items-center justify-between border-b border-border/80 bg-card/85 px-4 backdrop-blur-md lg:px-6">
      {/* Left: Mobile trigger + Colored Active Icon + Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Buka menu navigasi"
        >
          <Menu className="size-4" />
        </Button>

        <div className="flex items-center gap-2.5 min-w-0">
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

      {/* Right: Offline / Install / Date / Privacy / Search / Theme */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {!isOnline && (
          <Badge variant="warning" className="gap-1">
            <WifiOff className="size-3" />
            <span>Offline</span>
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

        {pinEnabled && (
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
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setCommandOpen(true)}
          aria-label="Pencarian cepat"
        >
          <Search className="size-4" />
        </Button>

        <ThemeToggle />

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
    </header>

    <LogoutConfirmDialog
      open={logoutDialogOpen}
      onOpenChange={setLogoutDialogOpen}
    />
    </>
  )
}
