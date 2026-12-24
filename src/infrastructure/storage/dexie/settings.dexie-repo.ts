import type { UserSettings } from '@/domain/models'
import type { ISettingsRepository } from '@/domain/repositories'
import { createDefaultSettings } from '@/infrastructure/storage/memory/seed-data'
import { db, ensureDatabaseSeeded } from './karsa-db'

export class DexieSettingsRepository implements ISettingsRepository {
  async get(): Promise<UserSettings> {
    await ensureDatabaseSeeded()
    const found = await db.settings.get('default')
    if (found) return found
    const defaults = createDefaultSettings()
    await db.settings.put(defaults)
    return defaults
  }

  async update(
    input: Partial<Omit<UserSettings, 'id' | 'updatedAt'>>,
  ): Promise<UserSettings> {
    const current = await this.get()
    const updated: UserSettings = {
      ...current,
      profile: {
        ...current.profile,
        ...(input.profile ?? {}),
      },
      preferences: {
        ...current.preferences,
        ...(input.preferences ?? {}),
      },
      updatedAt: new Date().toISOString(),
    }
    await db.settings.put(updated)
    return updated
  }

  async reset(): Promise<UserSettings> {
    const fresh = createDefaultSettings()
    await db.settings.put(fresh)
    return fresh
  }
}
