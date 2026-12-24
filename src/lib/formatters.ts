const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const compactNumberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
})

export function formatIDR(amount: number, options?: { showSign?: boolean }): string {
  const absFormatted = idrFormatter.format(Math.abs(amount))
  if (amount < 0) return `-${absFormatted}`
  if (options?.showSign && amount > 0) return `+${absFormatted}`
  return absFormatted
}

export function formatIDRCompact(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${compactNumberFormatter.format(abs / 1_000_000_000)}M`
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${compactNumberFormatter.format(abs / 1_000_000)}jt`
  }
  if (abs >= 1_000) {
    return `${sign}Rp${compactNumberFormatter.format(abs / 1_000)}rb`
  }
  return `${sign}Rp${abs}`
}

export function formatPercent(value: number, showSign = true): string {
  const rounded = Math.round(value * 10) / 10
  if (showSign && rounded > 0) return `+${rounded}%`
  return `${rounded}%`
}

export function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatDateLong(isoDate: string): string {
  const date = new Date(isoDate)
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatRelativeDay(isoDate: string): string {
  const date = new Date(isoDate)
  const today = new Date()
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round(
    (startOfTarget.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24),
  )

  if (diffDays === 0) return 'Hari ini'
  if (diffDays === -1) return 'Kemarin'
  if (diffDays === 1) return 'Besok'
  return formatDateShort(isoDate)
}

export function getGreetingByHour(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export function getCurrentMonthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split('-')
  const d = new Date(Number(yStr), Number(mStr) - 1 + deltaMonths, 1)
  return getCurrentMonthKey(d)
}

export function formatMonthYear(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-')
  const d = new Date(Number(yStr), Number(mStr) - 1, 1)
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function toDateInputValue(isoDate?: string): string {
  const d = isoDate ? new Date(isoDate) : new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
