import { type ReactNode, useEffect } from 'react'
import { ActionPopup } from '@/components/shared/ActionPopup'
import { AppLockScreen } from '@/components/shared/AppLockScreen'
import { AuthTransitionOverlay } from '@/components/shared/AuthTransitionOverlay'
import { PwaManager } from '@/components/shared/PwaManager'
import { Toaster } from '@/components/shared/Toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useAccessibilityStore } from '@/store/accessibility.store'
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

function AccessibilitySync() {
  const fontScale = useAccessibilityStore((s) => s.fontScale)
  const highContrast = useAccessibilityStore((s) => s.highContrast)
  const reducedMotion = useAccessibilityStore((s) => s.reducedMotion)
  const largeTouchTargets = useAccessibilityStore((s) => s.largeTouchTargets)

  useEffect(() => {
    const root = document.documentElement
    if (fontScale === 'normal') {
      root.removeAttribute('data-font-scale')
    } else {
      root.setAttribute('data-font-scale', fontScale)
    }
    root.classList.toggle('a11y-high-contrast', highContrast)
    root.classList.toggle('a11y-reduce-motion', reducedMotion === 'reduce')
    root.classList.toggle('a11y-large-targets', largeTouchTargets)
  }, [fontScale, highContrast, reducedMotion, largeTouchTargets])

  return null
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={150}>
      <ThemeSync />
      <AccessibilitySync />
      <PwaManager />
      <Toaster />
      <ActionPopup />
      <AppLockScreen />
      <AuthTransitionOverlay />
      {children}
    </TooltipProvider>
  )
}
