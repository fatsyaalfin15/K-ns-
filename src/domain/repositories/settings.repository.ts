import type { UserSettings } from '@/domain/models'

export interface ISettingsRepository {
  get(): Promise<UserSettings>
  update(input: Partial<Omit<UserSettings, 'id' | 'updatedAt'>>): Promise<UserSettings>
  reset(): Promise<UserSettings>
}
