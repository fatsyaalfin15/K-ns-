import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type FontScale = 'normal' | 'large' | 'xlarge'
export type MotionPreference = 'system' | 'reduce'

interface AccessibilityState {
  fontScale: FontScale
  highContrast: boolean
  reducedMotion: MotionPreference
  largeTouchTargets: boolean
  extendedReadTime: boolean

  setFontScale: (scale: FontScale) => void
  setHighContrast: (enabled: boolean) => void
  setReducedMotion: (pref: MotionPreference) => void
  setLargeTouchTargets: (enabled: boolean) => void
  setExtendedReadTime: (enabled: boolean) => void
  resetDefaults: () => void
}

const DEFAULTS = {
  fontScale: 'normal' as FontScale,
  highContrast: false,
  reducedMotion: 'system' as MotionPreference,
  largeTouchTargets: false,
  extendedReadTime: false,
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      ...DEFAULTS,

      setFontScale: (fontScale) => set({ fontScale }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setLargeTouchTargets: (largeTouchTargets) => set({ largeTouchTargets }),
      setExtendedReadTime: (extendedReadTime) => set({ extendedReadTime }),
      resetDefaults: () => set({ ...DEFAULTS }),
    }),
    {
      name: 'karsa-a11y-store',
    },
  ),
)

export function isReducedMotionActive(): boolean {
  const pref = useAccessibilityStore.getState().reducedMotion
  if (pref === 'reduce') return true
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return false
}
