import type { CurrencyCode } from './finance'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface UserProfile {
  name: string
  email: string
  role: string
  avatarInitials: string
}

export interface AppPreferences {
  currency: CurrencyCode
  locale: 'id-ID'
  theme: ThemeMode
  startOfWeek: 'monday' | 'sunday'
  compactNumbers: boolean
  monthlyIncomeTarget?: number
}

export interface UserSettings {
  id: string
  profile: UserProfile
  preferences: AppPreferences
  updatedAt: string
}
