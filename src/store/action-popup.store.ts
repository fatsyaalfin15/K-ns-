import { create } from 'zustand'
import { useAccessibilityStore } from './accessibility.store'

export type ActionPopupVariant = 'added' | 'deleted'

export interface ActionPopupAction {
  label: string
  onClick: () => void | Promise<void>
}

export interface ActionPopupItem {
  id: string
  variant: ActionPopupVariant
  title: string
  description?: string
  action?: ActionPopupAction
  durationMs: number
}

interface ActionPopupState {
  popup: ActionPopupItem | null
  show: (input: Omit<ActionPopupItem, 'id' | 'durationMs'> & { durationMs?: number }) => void
  close: () => void
}

let autoCloseTimer: ReturnType<typeof setTimeout> | null = null

function clearAutoClose() {
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer)
    autoCloseTimer = null
  }
}

export const useActionPopupStore = create<ActionPopupState>((set, get) => ({
  popup: null,

  show: ({ variant, title, description, action, durationMs }) => {
    clearAutoClose()
    const extended = useAccessibilityStore.getState().extendedReadTime
    const baseDuration = durationMs ?? (action ? 4500 : 2600)
    const resolvedDuration = extended ? Math.round(baseDuration * 2) : baseDuration
    const id = `popup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

    set({
      popup: {
        id,
        variant,
        title,
        description,
        action,
        durationMs: resolvedDuration,
      },
    })

    autoCloseTimer = setTimeout(() => {
      if (get().popup?.id === id) {
        set({ popup: null })
      }
      autoCloseTimer = null
    }, resolvedDuration)
  },

  close: () => {
    clearAutoClose()
    set({ popup: null })
  },
}))

export const actionPopup = {
  added: (title: string, description?: string) =>
    useActionPopupStore.getState().show({
      variant: 'added',
      title,
      description,
    }),
  deleted: (
    title: string,
    opts?: { description?: string; action?: ActionPopupAction },
  ) =>
    useActionPopupStore.getState().show({
      variant: 'deleted',
      title,
      description: opts?.description,
      action: opts?.action,
    }),
  close: () => useActionPopupStore.getState().close(),
}
