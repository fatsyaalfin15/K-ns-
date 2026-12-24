import { RefreshCw, Wifi, X } from 'lucide-react'
import { useEffect } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { Button } from '@/components/ui/button'
import { type BeforeInstallPromptEvent, usePwaStore } from '@/store/pwa.store'

export function PwaManager() {
  const offlineReady = usePwaStore((s) => s.offlineReady)
  const needRefresh = usePwaStore((s) => s.needRefresh)
  const applyUpdate = usePwaStore((s) => s.applyUpdate)
  const dismissNotifications = usePwaStore((s) => s.dismissNotifications)

  useEffect(() => {
    const store = usePwaStore.getState()

    const updateSW = registerSW({
      immediate: true,
      onOfflineReady() {
        usePwaStore.getState().setOfflineReady(true)
      },
      onNeedRefresh() {
        usePwaStore.getState().setNeedRefresh(true)
      },
    })
    store.setUpdateSwFn(updateSW)

    const onOnline = () => usePwaStore.getState().setOnline(true)
    const onOffline = () => usePwaStore.getState().setOnline(false)
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      usePwaStore.getState().setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const onAppInstalled = () => {
      usePwaStore.getState().setInstalled(true)
      usePwaStore.getState().setDeferredPrompt(null)
    }

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)

    // Request persistent storage so IndexedDB is protected from automatic eviction
    if (navigator.storage?.persisted) {
      void navigator.storage
        .persisted()
        .then(async (alreadyPersisted) => {
          if (alreadyPersisted) {
            usePwaStore.getState().setPersistentStorage(true)
            return
          }
          if (navigator.storage.persist) {
            const granted = await navigator.storage.persist()
            usePwaStore.getState().setPersistentStorage(granted)
          }
        })
        .catch(() => {
          usePwaStore.getState().setPersistentStorage(null)
        })
    }

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  if (!offlineReady && !needRefresh) return null

  return (
    <div className="fixed bottom-20 right-4 z-50 max-w-xs rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-xl lg:bottom-5 lg:right-5">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-foreground">
          {needRefresh ? (
            <RefreshCw className="size-3.5" />
          ) : (
            <Wifi className="size-3.5 text-positive" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-medium text-foreground">
            {needRefresh
              ? 'Pembaruan Karsa tersedia'
              : 'Aplikasi siap digunakan offline'}
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {needRefresh
              ? 'Muat ulang untuk mengaktifkan versi terbaru aplikasi.'
              : 'Aset utama telah disimpan di cache lokal untuk akses tanpa internet.'}
          </p>
          {needRefresh && (
            <Button
              type="button"
              size="sm"
              className="h-7 text-xs"
              onClick={() => void applyUpdate()}
            >
              Perbarui Sekarang
            </Button>
          )}
        </div>
        <button
          type="button"
          onClick={dismissNotifications}
          aria-label="Tutup notifikasi"
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
