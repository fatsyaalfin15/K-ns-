import { create } from 'zustand'
import type { AppPreferences, UserProfile, UserSettings } from '@/domain/models'
import type { LocalStorageStats } from '@/domain/repositories'
import { services } from '@/infrastructure/container'
import type { CsvImportResult, JsonImportResult } from '@/services/settings.service'
import { useAnalyticsStore } from './analytics.store'
import { useDashboardStore } from './dashboard.store'
import { useFinanceStore } from './finance.store'
import { useProductivityStore } from './productivity.store'

interface SettingsState {
  settings: UserSettings | null
  stats: LocalStorageStats | null
  isLoading: boolean
  error: string | null

  loadSettings: () => Promise<void>
  saveProfile: (input: {
    profile: Omit<UserProfile, 'avatarInitials'>
    preferences: Partial<AppPreferences>
  }) => Promise<void>
  exportJson: () => Promise<string>
  importJson: (jsonText: string) => Promise<JsonImportResult>
  exportCsv: () => Promise<string>
  importCsv: (csvText: string) => Promise<CsvImportResult>
  clearAllData: () => Promise<void>
}

async function refreshAllAppStores() {
  await Promise.all([
    useDashboardStore.getState().loadDashboard(),
    useFinanceStore.getState().loadFinance(),
    useProductivityStore.getState().loadProductivity(),
    useAnalyticsStore.getState().loadAnalytics(),
  ])
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  stats: null,
  isLoading: false,
  error: null,

  loadSettings: async () => {
    set({ isLoading: true, error: null })
    try {
      const [settings, stats] = await Promise.all([
        services.settings.getSettings(),
        services.settings.getStorageStats(),
      ])
      set({ settings, stats, isLoading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat pengaturan.',
        isLoading: false,
      })
    }
  },

  saveProfile: async (input) => {
    const updated = await services.settings.updateProfileAndPreferences(input)
    set({ settings: updated })
    await useDashboardStore.getState().loadDashboard()
  },

  exportJson: async () => {
    return services.settings.exportJsonBackup()
  },

  importJson: async (jsonText) => {
    const result = await services.settings.importJsonBackup(jsonText)
    await Promise.all([get().loadSettings(), refreshAllAppStores()])
    return result
  },

  exportCsv: async () => {
    return services.settings.exportTransactionsCsv()
  },

  importCsv: async (csvText) => {
    const result = await services.settings.importTransactionsCsv(csvText)
    await Promise.all([get().loadSettings(), refreshAllAppStores()])
    return result
  },

  clearAllData: async () => {
    await services.settings.clearAllLocalData()
    await Promise.all([get().loadSettings(), refreshAllAppStores()])
  },
}))
