import { create } from 'zustand'
import { services } from '@/infrastructure/container'
import type { DashboardSnapshot } from '@/services/dashboard.service'

export type CashflowRange = 3 | 6

interface DashboardState {
  snapshot: DashboardSnapshot | null
  cashflowRange: CashflowRange
  isLoading: boolean
  error: string | null
  loadDashboard: (months?: CashflowRange) => Promise<void>
  setCashflowRange: (months: CashflowRange) => Promise<void>
  toggleTask: (taskId: string) => Promise<void>
  toggleHabitToday: (habitId: string) => Promise<void>
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  snapshot: null,
  cashflowRange: 6,
  isLoading: false,
  error: null,

  loadDashboard: async (months) => {
    const range = months ?? get().cashflowRange
    set({ isLoading: true, error: null })
    try {
      const snapshot = await services.dashboard.getSnapshot(range)
      set({ snapshot, cashflowRange: range, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat data dashboard.',
        isLoading: false,
      })
    }
  },

  setCashflowRange: async (months) => {
    set({ cashflowRange: months })
    await get().loadDashboard(months)
  },

  toggleTask: async (taskId) => {
    const current = get().snapshot
    if (!current) return
    try {
      const updated = await services.dashboard.toggleTaskCompletion(taskId)
      set({
        snapshot: {
          ...current,
          todayTasks: current.todayTasks.map((t) => (t.id === taskId ? updated : t)),
        },
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memperbarui status tugas.',
      })
    }
  },

  toggleHabitToday: async (habitId) => {
    const current = get().snapshot
    if (!current) return
    try {
      const updated = await services.dashboard.toggleHabitToday(habitId)
      set({
        snapshot: {
          ...current,
          habits: current.habits.map((h) => (h.id === habitId ? updated : h)),
        },
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memperbarui kebiasaan.',
      })
    }
  },
}))
