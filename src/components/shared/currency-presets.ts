export interface QuickPreset {
  label: string
  value: number
}

export const DEFAULT_TX_PRESETS: QuickPreset[] = [
  { label: '+25rb', value: 25_000 },
  { label: '+50rb', value: 50_000 },
  { label: '+100rb', value: 100_000 },
  { label: '+500rb', value: 500_000 },
]

export const DEFAULT_LARGE_PRESETS: QuickPreset[] = [
  { label: '+500rb', value: 500_000 },
  { label: '+1jt', value: 1_000_000 },
  { label: '+2,5jt', value: 2_500_000 },
  { label: '+5jt', value: 5_000_000 },
]
