import { type ReactNode, useEffect } from 'react'
import { ActionPopup } from '@/components/shared/ActionPopup'
import { AppLockScreen } from '@/components/shared/AppLockScreen'
import { AuthTransitionOverlay } from '@/components/shared/AuthTransitionOverlay'
import { PwaManager } from '@/components/shared/PwaManager'
import { Toaster } from '@/components/shared/Toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useUiStore } from '@/store/ui.store'

function ThemeSync() {
  const theme = useUiStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches)
      root.classList.toggle('dark', isDark)
    }

    applyTheme()
    mediaQuery.addEventListener('change', applyTheme)
    return () => mediaQuery.removeEventListener('change', applyTheme)
  }, [theme])

  return null
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={150}>
      <ThemeSync />
      <PwaManager />
      <Toaster />
      <ActionPopup />
      <AppLockScreen />
      <AuthTransitionOverlay />
      {children}
    </TooltipProvider>
  )
}
