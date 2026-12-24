import { create } from 'zustand'
import { useAccessibilityStore } from './accessibility.store'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastAction {
  label: string
  onClick: () => void | Promise<void>
}

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  action?: ToastAction
}

interface ToastState {
  toasts: ToastItem[]
  push: (input: Omit<ToastItem, 'id' | 'variant'> & { variant?: ToastVariant; durationMs?: number }) => string
  dismiss: (id: string) => void
}

const timerMap = new Map<string, ReturnType<typeof setTimeout>>()

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  push: ({ title, description, variant = 'success', action, durationMs }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const item: ToastItem = { id, title, description, variant, action }

    set((state) => ({
      toasts: [...state.toasts.slice(-3), item],
    }))

    const extended = useAccessibilityStore.getState().extendedReadTime
    const baseTimeout = durationMs ?? (action ? 6000 : 3500)
    const timeout = extended ? Math.round(baseTimeout * 2) : baseTimeout
    const handle = setTimeout(() => {
      get().dismiss(id)
    }, timeout)
    timerMap.set(id, handle)

    return id
  },

  dismiss: (id) => {
    const handle = timerMap.get(id)
    if (handle) {
      clearTimeout(handle)
      timerMap.delete(id)
    }
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
}))

export const toast = {
  success: (title: string, opts?: { description?: string; action?: ToastAction }) =>
    useToastStore.getState().push({ title, variant: 'success', ...opts }),
  error: (title: string, opts?: { description?: string }) =>
    useToastStore.getState().push({ title, variant: 'error', durationMs: 5000, ...opts }),
  info: (title: string, opts?: { description?: string; action?: ToastAction }) =>
    useToastStore.getState().push({ title, variant: 'info', ...opts }),
}
