import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthSession, PublicAuthUser } from '@/domain/models'
import { services } from '@/infrastructure/container'
import type { LoginPayload, RegisterPayload } from '@/services/auth.service'
import { useDashboardStore } from './dashboard.store'
import { useSettingsStore } from './settings.store'

interface AuthState {
  session: AuthSession | null
  login: (payload: LoginPayload) => Promise<AuthSession>
  register: (payload: RegisterPayload) => Promise<PublicAuthUser>
  logout: () => void
}

async function syncAfterAuth() {
  await Promise.all([
    useDashboardStore.getState().loadDashboard(),
    useSettingsStore.getState().loadSettings(),
  ])
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,

      login: async (payload) => {
        const session = await services.auth.login(payload)
        set({ session })
        await syncAfterAuth()
        return session
      },

      register: async (payload) => {
        return services.auth.register(payload)
      },

      logout: () => {
        set({ session: null })
      },
    }),
    {
      name: 'karsa-auth-store',
      partialize: (state) => ({
        session: state.session,
      }),
    },
  ),
)
