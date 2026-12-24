import type { UserSettings } from '@/domain/models'
import type { ISettingsRepository } from '@/domain/repositories'
import { createDefaultSettings } from './seed-data'

export class MemorySettingsRepository implements ISettingsRepository {
  private current: UserSettings = createDefaultSettings()

  async get(): Promise<UserSettings> {
    return structuredClone(this.current)
  }

  async update(
    input: Partial<Omit<UserSettings, 'id' | 'updatedAt'>>,
  ): Promise<UserSettings> {
    this.current = {
      ...this.current,
      profile: {
        ...this.current.profile,
        ...(input.profile ?? {}),
      },
      preferences: {
        ...this.current.preferences,
        ...(input.preferences ?? {}),
      },
      updatedAt: new Date().toISOString(),
    }
    return structuredClone(this.current)
  }

  async reset(): Promise<UserSettings> {
    this.current = createDefaultSettings()
    return structuredClone(this.current)
  }
}
