import { create } from 'zustand'
import { services } from '@/infrastructure/container'
import { getCurrentMonthKey } from '@/lib/formatters'
import type {
  AnalyticsRangeMonths,
  AnalyticsSnapshot,
} from '@/services/analytics.service'

interface AnalyticsState {
  snapshot: AnalyticsSnapshot | null
  rangeMonths: AnalyticsRangeMonths
  selectedMonth: string
  isLoading: boolean
  error: string | null

  loadAnalytics: (
    rangeMonths?: AnalyticsRangeMonths,
    selectedMonth?: string,
  ) => Promise<void>
  setRangeMonths: (rangeMonths: AnalyticsRangeMonths) => Promise<void>
  setSelectedMonth: (selectedMonth: string) => Promise<void>
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  snapshot: null,
  rangeMonths: 6,
  selectedMonth: getCurrentMonthKey(),
  isLoading: false,
  error: null,

  loadAnalytics: async (range, month) => {
    const targetRange = range ?? get().rangeMonths
    const targetMonth = month ?? get().selectedMonth
    set({ isLoading: true, error: null })
    try {
      const snapshot = await services.analytics.getSnapshot(targetRange, targetMonth)
      set({
        snapshot,
        rangeMonths: targetRange,
        selectedMonth: targetMonth,
        isLoading: false,
      })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat laporan analitik.',
        isLoading: false,
      })
    }
  },

  setRangeMonths: async (rangeMonths) => {
    set({ rangeMonths })
    await get().loadAnalytics(rangeMonths, get().selectedMonth)
  },

  setSelectedMonth: async (selectedMonth) => {
    set({ selectedMonth })
    await get().loadAnalytics(get().rangeMonths, selectedMonth)
  },
}))
