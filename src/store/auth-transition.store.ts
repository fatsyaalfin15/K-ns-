import { create } from 'zustand'
import { isReducedMotionActive } from './accessibility.store'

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
    const reduced = isReducedMotionActive()
    set({
      visible: true,
      kind: 'login',
      phase: reduced ? 'done' : 'loading',
      userName,
    })

    const tNav = setTimeout(() => {
      onNavigate()
    }, reduced ? 120 : 450)

    const tDone = setTimeout(() => {
      set({ phase: 'done' })
    }, reduced ? 150 : 1400)

    const tExit = setTimeout(() => {
      set({ phase: 'exiting' })
    }, reduced ? 650 : 2350)

    const tHide = setTimeout(() => {
      set({ visible: false, phase: 'loading' })
    }, reduced ? 800 : 2650)

    activeTimers = [tNav, tDone, tExit, tHide]
  },

  playLogoutTransition: (onLogoutAndNavigate) => {
    clearAllTimers()
    const reduced = isReducedMotionActive()
    set({
      visible: true,
      kind: 'logout',
      phase: reduced ? 'done' : 'loading',
      userName: '',
    })

    const tLogout = setTimeout(() => {
      onLogoutAndNavigate()
    }, reduced ? 120 : 450)

    const tDone = setTimeout(() => {
      set({ phase: 'done' })
    }, reduced ? 150 : 1250)

    const tExit = setTimeout(() => {
      set({ phase: 'exiting' })
    }, reduced ? 600 : 2150)

    const tHide = setTimeout(() => {
      set({ visible: false, phase: 'loading' })
    }, reduced ? 750 : 2450)

    activeTimers = [tLogout, tDone, tExit, tHide]
  },
}))
