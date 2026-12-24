import { useCallback } from 'react'
import { formatIDR, formatIDRCompact } from '@/lib/formatters'
import { useUiStore } from '@/store/ui.store'

export const MASKED_IDR = 'Rp ••••••'

export function maskMoney(value: string, privacyMode: boolean): string {
  return privacyMode ? MASKED_IDR : value
}

export function useMoneyFormat() {
  const privacyMode = useUiStore((s) => s.privacyMode)

  const formatMoney = useCallback(
    (amount: number, options?: { showSign?: boolean }) => {
      if (privacyMode) return MASKED_IDR
      return formatIDR(amount, options)
    },
    [privacyMode],
  )

  const formatCompactMoney = useCallback(
    (amount: number) => {
      if (privacyMode) return 'Rp•••'
      return formatIDRCompact(amount)
    },
    [privacyMode],
  )

  return { privacyMode, formatMoney, formatCompactMoney }
}
