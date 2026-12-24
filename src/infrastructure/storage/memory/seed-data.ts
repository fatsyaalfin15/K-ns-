import type { TransactionCategory, UserSettings } from '@/domain/models'

export const DEFAULT_CATEGORIES: TransactionCategory[] = [
  { id: 'cat-salary', name: 'Gaji & Penghasilan', type: 'income', icon: 'briefcase' },
  { id: 'cat-freelance', name: 'Proyek Lepas', type: 'income', icon: 'laptop' },
  { id: 'cat-dividend', name: 'Imbal Hasil', type: 'income', icon: 'trending-up' },
  { id: 'cat-food', name: 'Makan & Minum', type: 'expense', icon: 'utensils' },
  { id: 'cat-transport', name: 'Transportasi', type: 'expense', icon: 'car' },
  { id: 'cat-housing', name: 'Hunian & Utilitas', type: 'expense', icon: 'home' },
  { id: 'cat-health', name: 'Kesehatan', type: 'expense', icon: 'heart-pulse' },
  { id: 'cat-subscription', name: 'Langganan Digital', type: 'expense', icon: 'repeat' },
  { id: 'cat-shopping', name: 'Kebutuhan Harian', type: 'expense', icon: 'shopping-bag' },
]

export function createDefaultSettings(): UserSettings {
  return {
    id: 'default',
    profile: {
      name: 'Pengguna Karsa',
      email: '',
      role: 'Personal Workspace',
      avatarInitials: 'PK',
    },
    preferences: {
      currency: 'IDR',
      locale: 'id-ID',
      theme: 'system',
      startOfWeek: 'monday',
      compactNumbers: false,
    },
    updatedAt: new Date().toISOString(),
  }
}

export const DEFAULT_SETTINGS: UserSettings = createDefaultSettings()
