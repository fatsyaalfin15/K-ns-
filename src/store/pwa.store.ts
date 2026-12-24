import { create } from 'zustand'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

interface PwaState {
  isOnline: boolean
  isInstalled: boolean
  isPersistentStorage: boolean | null
  offlineReady: boolean
  needRefresh: boolean
  deferredPrompt: BeforeInstallPromptEvent | null
  updateSwFn: ((reloadPage?: boolean) => Promise<void>) | null

  setOnline: (online: boolean) => void
  setInstalled: (installed: boolean) => void
  setPersistentStorage: (persisted: boolean | null) => void
  setOfflineReady: (ready: boolean) => void
  setNeedRefresh: (need: boolean) => void
  setDeferredPrompt: (event: BeforeInstallPromptEvent | null) => void
  setUpdateSwFn: (fn: ((reloadPage?: boolean) => Promise<void>) | null) => void
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
  applyUpdate: () => Promise<void>
  dismissNotifications: () => void
}

export const usePwaStore = create<PwaState>((set, get) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isInstalled:
    typeof window !== 'undefined' &&
    window.matchMedia('(display-mode: standalone)').matches,
  isPersistentStorage: null,
  offlineReady: false,
  needRefresh: false,
  deferredPrompt: null,
  updateSwFn: null,

  setOnline: (isOnline) => set({ isOnline }),
  setInstalled: (isInstalled) => set({ isInstalled }),
  setPersistentStorage: (isPersistentStorage) => set({ isPersistentStorage }),
  setOfflineReady: (offlineReady) => set({ offlineReady }),
  setNeedRefresh: (needRefresh) => set({ needRefresh }),
  setDeferredPrompt: (deferredPrompt) => set({ deferredPrompt }),
  setUpdateSwFn: (updateSwFn) => set({ updateSwFn }),

  promptInstall: async () => {
    const promptEvent = get().deferredPrompt
    if (!promptEvent) return 'unavailable'
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    if (choice.outcome === 'accepted') {
      set({ deferredPrompt: null, isInstalled: true })
    }
    return choice.outcome
  },

  applyUpdate: async () => {
    const fn = get().updateSwFn
    if (fn) {
      await fn(true)
    }
    set({ needRefresh: false })
  },

  dismissNotifications: () => set({ offlineReady: false, needRefresh: false }),
}))
