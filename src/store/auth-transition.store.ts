import { create } from 'zustand'

export type AuthTransitionKind = 'login' | 'logout'
export type AuthTransitionPhase = 'loading' | 'done' | 'exiting'

interface AuthTransitionState {
  visible: boolean
  kind: AuthTransitionKind
  phase: AuthTransitionPhase
  userName: string

  playLoginTransition: (userName: string, onNavigate: () => void) => void
  playLogoutTransition: (onLogoutAndNavigate: () => void) => void
}

let activeTimers: ReturnType<typeof setTimeout>[] = []

function clearAllTimers() {
  for (const t of activeTimers) clearTimeout(t)
  activeTimers = []
}

export const useAuthTransitionStore = create<AuthTransitionState>((set) => ({
  visible: false,
  kind: 'login',
  phase: 'loading',
  userName: '',

  playLoginTransition: (userName, onNavigate) => {
    clearAllTimers()
    set({
      visible: true,
      kind: 'login',
      phase: 'loading',
      userName,
    })

    // Navigate to Dashboard behind the overlay so data is ready when it lifts
    const tNav = setTimeout(() => {
      onNavigate()
    }, 450)

    // Morph orbital ring into emerald checkmark ✓ after a full graceful orbit
    const tDone = setTimeout(() => {
      set({ phase: 'done' })
    }, 1400)

    // Begin smooth fade-out
    const tExit = setTimeout(() => {
      set({ phase: 'exiting' })
    }, 2350)

    // Unmount overlay
    const tHide = setTimeout(() => {
      set({ visible: false, phase: 'loading' })
    }, 2650)

    activeTimers = [tNav, tDone, tExit, tHide]
  },

  playLogoutTransition: (onLogoutAndNavigate) => {
    clearAllTimers()
    set({
      visible: true,
      kind: 'logout',
      phase: 'loading',
      userName: '',
    })

    // Execute logout & navigate to /login cleanly behind the overlay
    const tLogout = setTimeout(() => {
      onLogoutAndNavigate()
    }, 450)

    // Morph orbital ring into secure lock badge
    const tDone = setTimeout(() => {
      set({ phase: 'done' })
    }, 1250)

    // Smooth fade-out
    const tExit = setTimeout(() => {
      set({ phase: 'exiting' })
    }, 2150)

    // Unmount overlay
    const tHide = setTimeout(() => {
      set({ visible: false, phase: 'loading' })
    }, 2450)

    activeTimers = [tLogout, tDone, tExit, tHide]
  },
}))
