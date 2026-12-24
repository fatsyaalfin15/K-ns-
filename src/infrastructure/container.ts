import { AnalyticsService } from '@/services/analytics.service'
import { AuthService } from '@/services/auth.service'
import { DashboardService } from '@/services/dashboard.service'
import { FinanceService } from '@/services/finance.service'
import { ProductivityService } from '@/services/productivity.service'
import { SettingsService } from '@/services/settings.service'
import { createDexieRepositoryRegistry } from './storage/dexie'
import { createMemoryRepositoryRegistry } from './storage/memory'
import type { RepositoryRegistry, StorageDriver } from './storage/types'

/**
 * Dependency Injection Container.
 *
 * Active persistent local storage uses Dexie.js ('indexeddb').
 * Future Full-Stack upgrades can switch ACTIVE_STORAGE_DRIVER to 'rest-api'
 * (Node.js + PostgreSQL) with zero changes required in UI or service layers.
 */
const ACTIVE_STORAGE_DRIVER: StorageDriver = 'indexeddb'

function buildRepositoryRegistry(driver: StorageDriver): RepositoryRegistry {
  switch (driver) {
    case 'indexeddb':
      return createDexieRepositoryRegistry()
    case 'memory':
      return createMemoryRepositoryRegistry()
    case 'rest-api':
      // Prepared for future Node.js + PostgreSQL REST backend
      return createDexieRepositoryRegistry()
  }
}

export const repositories: RepositoryRegistry = buildRepositoryRegistry(ACTIVE_STORAGE_DRIVER)

const financeService = new FinanceService(repositories)

export const services = {
  auth: new AuthService(repositories),
  dashboard: new DashboardService(repositories),
  finance: financeService,
  productivity: new ProductivityService(repositories),
  analytics: new AnalyticsService(repositories),
  settings: new SettingsService(repositories, financeService),
}
