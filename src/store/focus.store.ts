import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toLocalDateKey } from '@/domain/utils/streak'

export type FocusMode = 'focus' | 'break'

export const FOCUS_DURATION_SEC = 25 * 60
export const BREAK_DURATION_SEC = 5 * 60

interface FocusState {
  mode: FocusMode
  remainingSec: number
  isRunning: boolean
  linkedTaskId: string
  sessionsToday: number
  sessionsDate: string

  setMode: (mode: FocusMode) => void
  setLinkedTaskId: (taskId: string) => void
  toggleRunning: () => void
  pause: () => void
  reset: () => void
  tick: () => { completedMode: FocusMode | null }
}

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      mode: 'focus',
      remainingSec: FOCUS_DURATION_SEC,
      isRunning: false,
      linkedTaskId: '',
      sessionsToday: 0,
      sessionsDate: toLocalDateKey(),

      setMode: (mode) =>
        set({
          mode,
          isRunning: false,
          remainingSec: mode === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC,
        }),

      setLinkedTaskId: (linkedTaskId) => set({ linkedTaskId }),

      toggleRunning: () => set((s) => ({ isRunning: !s.isRunning })),

      pause: () => set({ isRunning: false }),

      reset: () => {
        const mode = get().mode
        set({
          isRunning: false,
          remainingSec: mode === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC,
        })
      },

      tick: () => {
        const state = get()
        if (!state.isRunning) return { completedMode: null }

        if (state.remainingSec > 1) {
          set({ remainingSec: state.remainingSec - 1 })
          return { completedMode: null }
        }

        const today = toLocalDateKey()
        const prevCount = state.sessionsDate === today ? state.sessionsToday : 0
        const completedMode = state.mode
        const nextMode: FocusMode = completedMode === 'focus' ? 'break' : 'focus'

        set({
          isRunning: false,
          mode: nextMode,
          remainingSec:
            nextMode === 'focus' ? FOCUS_DURATION_SEC : BREAK_DURATION_SEC,
          sessionsToday: completedMode === 'focus' ? prevCount + 1 : prevCount,
          sessionsDate: today,
        })

        return { completedMode }
      },
    }),
    {
      name: 'karsa-focus-store',
      partialize: (state) => ({
        sessionsToday: state.sessionsToday,
        sessionsDate: state.sessionsDate,
        linkedTaskId: state.linkedTaskId,
      }),
    },
  ),
)
