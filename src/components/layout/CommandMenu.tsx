import { ArrowRight, Contrast, Eye, EyeOff, Moon, PauseCircle, Search, Sun } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { NAV_GROUPS, NAV_ITEMS } from '@/lib/constants'
import { useAccessibilityStore } from '@/store/accessibility.store'
import { useUiStore } from '@/store/ui.store'
import { getNavColor, NAV_ICON_MAP } from './nav-icons'

export function CommandMenu() {
  const open = useUiStore((s) => s.commandOpen)
  const setOpen = useUiStore((s) => s.setCommandOpen)
  const toggleTheme = useUiStore((s) => s.toggleTheme)
  const theme = useUiStore((s) => s.theme)
  const privacyMode = useUiStore((s) => s.privacyMode)
  const togglePrivacyMode = useUiStore((s) => s.togglePrivacyMode)
  const highContrast = useAccessibilityStore((s) => s.highContrast)
  const setHighContrast = useAccessibilityStore((s) => s.setHighContrast)
  const reducedMotion = useAccessibilityStore((s) => s.reducedMotion)
  const setReducedMotion = useAccessibilityStore((s) => s.setReducedMotion)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setQuery('')
    setOpen(nextOpen)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (open) setQuery('')
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen])

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return NAV_ITEMS
    return NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        NAV_GROUPS[item.group].toLowerCase().includes(q),
    )
  }, [query])

  const handleSelectRoute = (path: string) => {
    navigate(path)
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent hideClose className="max-w-md gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Pencarian Cepat</DialogTitle>
        <DialogDescription className="sr-only">
          Navigasi cepat antar modul dan pengaturan tema.
        </DialogDescription>

        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik halaman atau perintah..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
            Navigasi
          </div>
          {filteredNav.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;
            </p>
          ) : (
            <ul className="space-y-0.5">
              {filteredNav.map((item) => {
                const Icon = NAV_ICON_MAP[item.id]
                const color = getNavColor(item.id)
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRoute(item.path)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        {Icon && (
                          <span
                            className={`flex size-6 items-center justify-center rounded-md ${color.badgeBg} ${color.iconColor}`}
                          >
                            <Icon className="size-3.5" />
                          </span>
                        )}
                        <span>{item.label}</span>
                        <span className="text-[11px] font-normal text-muted-foreground">
                          {NAV_GROUPS[item.group]}
                        </span>
                      </span>
                      <ArrowRight className="size-3 text-muted-foreground" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="mt-2 border-t border-border pt-2">
            <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              Preferensi Cepat
            </div>
            <button
              type="button"
              onClick={() => {
                togglePrivacyMode()
                handleOpenChange(false)
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {privacyMode ? (
                  <Eye className="size-3.5 text-primary" />
                ) : (
                  <EyeOff className="size-3.5 text-muted-foreground" />
                )}
                <span>
                  {privacyMode ? 'Tampilkan Nominal Saldo' : 'Sembunyikan Nominal Saldo'}
                </span>
              </span>
              <span className="text-[11px] text-muted-foreground">
                {privacyMode ? 'Aktif' : 'Mati'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                toggleTheme()
                handleOpenChange(false)
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Sun className="size-3.5 text-muted-foreground" />
                ) : (
                  <Moon className="size-3.5 text-muted-foreground" />
                )}
                <span>Ganti Tema Terang / Gelap</span>
              </span>
              <span className="text-[11px] text-muted-foreground capitalize">{theme}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHighContrast(!highContrast)
                handleOpenChange(false)
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Contrast className="size-3.5 text-muted-foreground" />
                <span>Mode Kontras Tinggi</span>
              </span>
              <span className="text-[11px] text-muted-foreground">
                {highContrast ? 'Aktif' : 'Mati'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReducedMotion(reducedMotion === 'reduce' ? 'system' : 'reduce')
                handleOpenChange(false)
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <PauseCircle className="size-3.5 text-muted-foreground" />
                <span>Kurangi Animasi &amp; Gerakan</span>
              </span>
              <span className="text-[11px] text-muted-foreground">
                {reducedMotion === 'reduce' ? 'Aktif' : 'Sistem'}
              </span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
