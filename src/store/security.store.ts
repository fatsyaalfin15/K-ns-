import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const PIN_SALT = 'karsa-local-pin-v1::'

async function hashPin(pin: string): Promise<string> {
  const input = `${PIN_SALT}${pin}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback deterministic hash for non-HTTPS local LAN testing
  let h = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `fnv-${(h >>> 0).toString(16)}`
}

interface SecurityState {
  pinEnabled: boolean
  pinHash: string | null
  pinLength: number
  isLocked: boolean

  enablePin: (pin: string) => Promise<void>
  verifyPin: (pin: string) => Promise<boolean>
  disablePin: (currentPin: string) => Promise<boolean>
  lockApp: () => void
}

export const useSecurityStore = create<SecurityState>()(
  persist(
    (set, get) => ({
      pinEnabled: false,
      pinHash: null,
      pinLength: 4,
      isLocked: false,

      enablePin: async (pin) => {
        if (!/^\d{4,6}$/.test(pin)) {
          throw new Error('PIN harus terdiri dari 4 hingga 6 digit angka.')
        }
        const hashed = await hashPin(pin)
        set({
          pinEnabled: true,
          pinHash: hashed,
          pinLength: pin.length,
          isLocked: false,
        })
      },

      verifyPin: async (pin) => {
        const stored = get().pinHash
        if (!stored) {
          set({ isLocked: false })
          return true
        }
        const candidate = await hashPin(pin)
        if (candidate === stored) {
          set({ isLocked: false })
          return true
        }
        return false
      },

      disablePin: async (currentPin) => {
        const stored = get().pinHash
        if (!stored) {
          set({ pinEnabled: false, pinHash: null, isLocked: false })
          return true
        }
        const candidate = await hashPin(currentPin)
        if (candidate !== stored) return false
        set({
          pinEnabled: false,
          pinHash: null,
          pinLength: 4,
          isLocked: false,
        })
        return true
      },

      lockApp: () => {
        if (get().pinEnabled) {
          set({ isLocked: true })
        }
      },
    }),
    {
      name: 'karsa-security-store',
      partialize: (state) => ({
        pinEnabled: state.pinEnabled,
        pinHash: state.pinHash,
        pinLength: state.pinLength,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && state.pinEnabled && state.pinHash) {
          state.isLocked = true
        }
      },
    },
  ),
)
