import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode } from '@/domain/models'

interface UiState {
  theme: ThemeMode
  sidebarCollapsed: boolean
  privacyMode: boolean
  mobileMenuOpen: boolean
  commandOpen: boolean
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleSidebar: () => void
  setPrivacyMode: (enabled: boolean) => void
  togglePrivacyMode: () => void
  setMobileMenuOpen: (open: boolean) => void
  setCommandOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      sidebarCollapsed: false,
      privacyMode: false,
      mobileMenuOpen: false,
      commandOpen: false,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => {
        const current = get().theme
        const isCurrentlyDark =
          current === 'dark' ||
          (current === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches)
        set({ theme: isCurrentlyDark ? 'light' : 'dark' })
      },
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setPrivacyMode: (privacyMode) => set({ privacyMode }),
      togglePrivacyMode: () => set((s) => ({ privacyMode: !s.privacyMode })),
      setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
      setCommandOpen: (commandOpen) => set({ commandOpen }),
    }),
    {
      name: 'karsa-ui-store',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        privacyMode: state.privacyMode,
      }),
    },
  ),
)
